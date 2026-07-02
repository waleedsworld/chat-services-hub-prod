import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { apiService } from "./apiService";

const BASE_URL = "https://whatsappmarket.applytocollege.pk";

/** Build a minimal Response-like stub for the global fetch mock. */
function mockResponse(
  body: unknown,
  init: { ok?: boolean; status?: number; asText?: boolean } = {},
) {
  const { ok = true, status = 200, asText = false } = init;
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return {
    ok,
    status,
    json: async () => (typeof body === "string" ? JSON.parse(body) : body),
    text: async () => (asText ? text : text),
  } as unknown as Response;
}

describe("apiService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    // Silence the informational console noise the service emits on success/error.
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const fetchMock = () => globalThis.fetch as unknown as ReturnType<typeof vi.fn>;

  describe("createCampaign", () => {
    const validPayload = {
      name: "spring",
      message: "hi",
      start_time: "09:00",
      end_time: "17:00",
      timezone: "Asia/Karachi",
      created_by: "waleed",
      image: new File(["x"], "promo.png", { type: "image/png" }),
      list_name: "leads",
    };

    it("throws before calling the network when no image is supplied", async () => {
      await expect(
        apiService.createCampaign({ ...validPayload, image: null }),
      ).rejects.toThrow("Image file is required");
      expect(fetchMock()).not.toHaveBeenCalled();
    });

    it("posts multipart form data and returns the parsed body on success", async () => {
      fetchMock().mockResolvedValueOnce(
        mockResponse({ status: "success", campaign_id: "c1" }),
      );

      const result = await apiService.createCampaign(validPayload);

      expect(result).toEqual({ status: "success", campaign_id: "c1" });
      const [url, options] = fetchMock().mock.calls[0];
      expect(url).toBe(`${BASE_URL}/campaign/create`);
      expect(options.method).toBe("POST");
      expect(options.body).toBeInstanceOf(FormData);
      expect((options.body as FormData).get("name")).toBe("spring");
    });

    it("surfaces the server error message when status is not success", async () => {
      fetchMock().mockResolvedValueOnce(
        mockResponse({ status: "error", error: "quota exceeded" }),
      );

      await expect(apiService.createCampaign(validPayload)).rejects.toThrow(
        "quota exceeded",
      );
    });
  });

  describe("addNumbersToCampaign", () => {
    it("strips non-digits and applies the prefix to each phone number", async () => {
      fetchMock().mockResolvedValueOnce(mockResponse({ status: "success" }));

      await apiService.addNumbersToCampaign(
        "c9",
        [{ name: "Ann", phone: "(300) 123-4567" }],
        "92",
      );

      const [url, options] = fetchMock().mock.calls[0];
      expect(url).toBe(`${BASE_URL}/campaign/add_numbers/c9`);
      expect(JSON.parse(options.body as string)).toEqual({
        numbers: [{ name: "Ann", phone: "923001234567" }],
      });
    });

    it("keeps the digits unchanged when no prefix is provided", async () => {
      fetchMock().mockResolvedValueOnce(mockResponse({ status: "success" }));

      await apiService.addNumbersToCampaign("c9", [
        { name: "Bob", phone: "0300-999-8888" },
      ]);

      const [, options] = fetchMock().mock.calls[0];
      expect(JSON.parse(options.body as string).numbers[0].phone).toBe(
        "03009998888",
      );
    });
  });

  describe("getCampaignStatus", () => {
    it("rejects when the HTTP response is not ok", async () => {
      fetchMock().mockResolvedValueOnce(mockResponse({}, { ok: false, status: 500 }));
      await expect(apiService.getCampaignStatus("c1")).rejects.toThrow(
        "Failed to fetch campaign status",
      );
    });

    it("returns the payload on a successful response", async () => {
      const payload = {
        status: "success",
        campaign: {
          name: "x",
          total_numbers: 10,
          messages_sent: 4,
          messages_pending: 6,
          status: "running",
          time_window: "9-5",
        },
      };
      fetchMock().mockResolvedValueOnce(mockResponse(payload));
      await expect(apiService.getCampaignStatus("c1")).resolves.toEqual(payload);
    });
  });

  describe("listAllCampaigns", () => {
    it("sanitizes NaN tokens and coerces null numeric fields to zero", async () => {
      const raw = JSON.stringify({
        status: "success",
        campaigns: [
          {
            campaign_id: 42,
            name: "promo",
            messages_pending: null,
            messages_sent: 5,
            total_numbers: null,
          },
        ],
      }).replace('"messages_sent":5', '"messages_sent":NaN');

      fetchMock().mockResolvedValueOnce(mockResponse(raw, { asText: true }));

      const result = await apiService.listAllCampaigns("waleed");

      expect(result.status).toBe("success");
      const campaign = result.campaigns[0];
      // campaign_id is coerced to a string.
      expect(campaign.campaign_id).toBe("42");
      // null pending/total become 0; NaN (sanitized to null) also becomes 0.
      expect(campaign.messages_pending).toBe(0);
      expect(campaign.total_numbers).toBe(0);
      expect(campaign.messages_sent).toBe(0);
    });

    it("throws when the response shape is invalid", async () => {
      fetchMock().mockResolvedValueOnce(
        mockResponse(JSON.stringify({ status: "success" }), { asText: true }),
      );
      await expect(apiService.listAllCampaigns("waleed")).rejects.toThrow(
        "Invalid response format from server",
      );
    });

    it("throws on a non-ok HTTP status", async () => {
      fetchMock().mockResolvedValueOnce(
        mockResponse("", { ok: false, status: 404, asText: true }),
      );
      await expect(apiService.listAllCampaigns("waleed")).rejects.toThrow(
        "HTTP error! status: 404",
      );
    });
  });

  describe("updateMessageStatus", () => {
    it("sends the phone and status in the request body", async () => {
      fetchMock().mockResolvedValueOnce(mockResponse({ status: "success" }));

      await apiService.updateMessageStatus("c3", "923001112222", "sent");

      const [url, options] = fetchMock().mock.calls[0];
      expect(url).toBe(`${BASE_URL}/campaign/update_status/c3`);
      expect(JSON.parse(options.body as string)).toEqual({
        phone: "923001112222",
        status: "sent",
      });
    });
  });
});
