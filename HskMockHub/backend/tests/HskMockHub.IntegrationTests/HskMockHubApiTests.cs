using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace HskMockHub.IntegrationTests;

public class HskMockHubApiTests(CustomWebApplicationFactory factory) : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Healthz_ReturnsOk()
    {
        var response = await _client.GetAsync("/healthz");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task HskLevels_ReturnsSixLevels_AndUsesCacheOnSecondRequest()
    {
        var first = await _client.GetAsync("/api/hsk-levels");
        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        Assert.Equal("MISS", first.Headers.GetValues("X-Cache").First());

        var levels = await first.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(6, levels.GetArrayLength());

        var second = await _client.GetAsync("/api/hsk-levels");
        Assert.Equal(HttpStatusCode.OK, second.StatusCode);
        Assert.Equal("HIT", second.Headers.GetValues("X-Cache").First());
    }

    [Fact]
    public async Task Login_WithWrongPassword_Returns401()
    {
        var response = await _client.PostAsJsonAsync("/api/auth/login", new
        {
            email = "student@hsk.local",
            password = "WrongPassword123"
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task PracticeQuestions_CanHidePinyin()
    {
        var response = await _client.GetAsync("/api/practice/questions?limit=3&includePinyin=false");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var items = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(items.GetArrayLength() > 0);
        Assert.Equal(JsonValueKind.Null, items[0].GetProperty("pinyin").ValueKind);
    }

    [Fact]
    public async Task QuestionsEndpoint_EnforcesRoleAuthorization()
    {
        // 1. Unauthenticated -> 401
        var anon = await _client.GetAsync("/api/questions");
        Assert.Equal(HttpStatusCode.Unauthorized, anon.StatusCode);

        // 2. Student -> 403
        var studentToken = await LoginAndGetAccessTokenAsync("student@hsk.local", "Student@123");
        var studentRequest = new HttpRequestMessage(HttpMethod.Get, "/api/questions");
        studentRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", studentToken);
        var studentResponse = await _client.SendAsync(studentRequest);
        Assert.Equal(HttpStatusCode.Forbidden, studentResponse.StatusCode);

        // 3. Teacher -> 200
        var teacherToken = await LoginAndGetAccessTokenAsync("teacher@hsk.local", "Teacher@123");
        var teacherRequest = new HttpRequestMessage(HttpMethod.Get, "/api/questions");
        teacherRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", teacherToken);
        var teacherResponse = await _client.SendAsync(teacherRequest);
        Assert.Equal(HttpStatusCode.OK, teacherResponse.StatusCode);
    }

    [Fact]
    public async Task FullExamFlow_JoinSaveSubmit_ReturnsQrAndPublicVerification()
    {
        var token = await LoginAndGetAccessTokenAsync("student@hsk.local", "Student@123");
        var authed = factory.CreateClient();
        authed.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        // Join seeded HSK1-DEMO session
        var joinResponse = await authed.PostAsJsonAsync("/api/attempts/join", new { accessCode = "HSK1-DEMO" });
        Assert.Equal(HttpStatusCode.Created, joinResponse.StatusCode);
        var attemptView = await joinResponse.Content.ReadFromJsonAsync<JsonElement>();
        var attemptId = attemptView.GetProperty("attemptId").GetString()!;
        var firstQuestion = attemptView.GetProperty("questions")[0];
        var questionId = firstQuestion.GetProperty("questionId").GetString()!;
        var optionId = firstQuestion.GetProperty("options")[0].GetProperty("id").GetString()!;

        // Save an answer
        var saveResponse = await authed.PutAsJsonAsync($"/api/attempts/{attemptId}/answers", new
        {
            questionId,
            selectedOptionId = optionId
        });
        Assert.Equal(HttpStatusCode.NoContent, saveResponse.StatusCode);

        // Submit & auto-grade
        var submitResponse = await authed.PostAsync($"/api/attempts/{attemptId}/submit", null);
        Assert.Equal(HttpStatusCode.OK, submitResponse.StatusCode);
        var result = await submitResponse.Content.ReadFromJsonAsync<JsonElement>();
        var verifyToken = result.GetProperty("verificationToken").GetString()!;
        Assert.False(string.IsNullOrWhiteSpace(verifyToken));

        // Fetch QR code PNG
        var qrResponse = await authed.GetAsync($"/api/results/{attemptId}/qr");
        Assert.Equal(HttpStatusCode.OK, qrResponse.StatusCode);
        Assert.Equal("image/png", qrResponse.Content.Headers.ContentType?.MediaType);
        var qrBytes = await qrResponse.Content.ReadAsByteArrayAsync();
        Assert.True(qrBytes.Length > 100);

        // Public verification without auth header
        var verifyResponse = await _client.GetAsync($"/api/results/verify/{verifyToken}");
        Assert.Equal(HttpStatusCode.OK, verifyResponse.StatusCode);
        var verified = await verifyResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("B. H. Nhãn", verified.GetProperty("maskedStudentName").GetString());
        Assert.Equal("HSK 1", verified.GetProperty("hskLevelName").GetString());
    }

    [Fact]
    public async Task VocabularyEndpoints_ReturnFullHskDictionaryRadicalsAndStats()
    {
        var stats1 = await _client.GetAsync("/api/vocabulary/stats");
        Assert.Equal(HttpStatusCode.OK, stats1.StatusCode);
        Assert.Equal("MISS", stats1.Headers.GetValues("X-Cache").First());
        var statsJson = await stats1.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(statsJson.GetProperty("totalWords").GetInt32() >= 4900);
        Assert.Equal(214, statsJson.GetProperty("totalRadicals").GetInt32());

        var stats2 = await _client.GetAsync("/api/vocabulary/stats");
        Assert.Equal("HIT", stats2.Headers.GetValues("X-Cache").First());

        var search = await _client.GetAsync("/api/vocabulary?level=1&search=xue%20xi&page=1&pageSize=10");
        Assert.Equal(HttpStatusCode.OK, search.StatusCode);
        var searchJson = await search.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(searchJson.GetProperty("totalCount").GetInt32() >= 1);
        Assert.Equal("学习", searchJson.GetProperty("items")[0].GetProperty("simplified").GetString());
        Assert.Equal("học tập", searchJson.GetProperty("items")[0].GetProperty("hanViet").GetString());

        var radicals = await _client.GetAsync("/api/vocabulary/radicals");
        Assert.Equal(HttpStatusCode.OK, radicals.StatusCode);
        var radicalsJson = await radicals.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(214, radicalsJson.GetArrayLength());

        var openSessions = await _client.GetAsync("/api/exam-sessions/open");
        Assert.Equal(HttpStatusCode.OK, openSessions.StatusCode);
        var openJson = await openSessions.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(6, openJson.GetArrayLength());
    }

    private async Task<string> LoginAndGetAccessTokenAsync(string email, string password)
    {
        var response = await _client.PostAsJsonAsync("/api/auth/login", new { email, password });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var json = await response.Content.ReadFromJsonAsync<JsonElement>();
        return json.GetProperty("accessToken").GetString()!;
    }
}
