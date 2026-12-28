import { describe, expect, it } from "vitest";
import {
  buildSafeDirectionsUrl,
  calculateHaversineDistanceMeters,
  formatDistanceTr,
  isValidCoordinates,
} from "@/lib/facilities/distance";
import {
  classifyOsmFacility,
  isVerifiedEmergencyTag,
} from "@/lib/facilities/overpass";
import { TURKEY_PROVINCES } from "@/lib/facilities/turkeyLocations";

describe("Location-Based Facilities Utilities (Faz 8)", () => {
  describe("coordinates & Haversine distance", () => {
    it("validates geographic coordinate bounds", () => {
      expect(isValidCoordinates({ lat: 41.0082, lng: 28.9784 })).toBe(true);
      expect(isValidCoordinates({ lat: 91, lng: 28 })).toBe(false);
      expect(isValidCoordinates({ lat: 41, lng: -181 })).toBe(false);
      expect(isValidCoordinates({ lat: Number.NaN, lng: 28 })).toBe(false);
    });

    it("calculates realistic distance between Kadıköy and Beşiktaş (~5.8-6.2 km)", () => {
      const meters = calculateHaversineDistanceMeters(
        { lat: 40.9909, lng: 29.0293 },
        { lat: 41.0422, lng: 29.0067 },
      );
      expect(meters).toBeGreaterThan(5_500);
      expect(meters).toBeLessThan(6_500);
    });

    it("returns 0 meters for identical coordinates and throws on invalid input", () => {
      expect(
        calculateHaversineDistanceMeters(
          { lat: 39.92, lng: 32.85 },
          { lat: 39.92, lng: 32.85 },
        ),
      ).toBe(0);

      expect(() =>
        calculateHaversineDistanceMeters(
          { lat: 120, lng: 32.85 },
          { lat: 39.92, lng: 32.85 },
        ),
      ).toThrow();
    });

    it("formats distances cleanly in Turkish units", () => {
      expect(formatDistanceTr(450)).toBe("450 m");
      expect(formatDistanceTr(1500)).toBe("1,5 km");
      expect(formatDistanceTr(-5)).toBe("—");
    });

    it("builds safe https:// OpenStreetMap directions URLs", () => {
      const url = buildSafeDirectionsUrl(
        { lat: 41.0422, lng: 29.0067 },
        { lat: 40.9909, lng: 29.0293 },
      );
      expect(url.startsWith("https://www.openstreetmap.org/directions?")).toBe(
        true,
      );
    });
  });

  describe("strict emergency verification (never guess ER status)", () => {
    it("marks hospital as emergency ONLY when emergency=yes or speciality includes emergency", () => {
      expect(
        isVerifiedEmergencyTag({ amenity: "hospital", emergency: "yes" }),
      ).toBe(true);
      expect(
        isVerifiedEmergencyTag({
          amenity: "hospital",
          "healthcare:speciality": "general;emergency",
        }),
      ).toBe(true);
      expect(isVerifiedEmergencyTag({ amenity: "hospital" })).toBe(false);
      expect(
        isVerifiedEmergencyTag({ amenity: "hospital", emergency: "no" }),
      ).toBe(false);
    });

    it("never marks pharmacies as emergency rooms even if emergency=yes tag is present", () => {
      expect(
        isVerifiedEmergencyTag({ amenity: "pharmacy", emergency: "yes" }),
      ).toBe(false);
      expect(
        classifyOsmFacility({ amenity: "pharmacy", emergency: "yes" }),
      ).toEqual({
        type: "pharmacy",
        hasVerifiedEmergency: false,
      });
    });

    it("classifies unverified hospitals as hospital, not emergency", () => {
      expect(
        classifyOsmFacility({ amenity: "hospital", name: "Örnek Devlet Hastanesi" }),
      ).toEqual({
        type: "hospital",
        hasVerifiedEmergency: false,
      });
    });
  });

  describe("Turkey manual fallback locations", () => {
    it("provides valid coordinates for all fallback provinces and districts", () => {
      expect(TURKEY_PROVINCES.length).toBeGreaterThanOrEqual(8);
      for (const province of TURKEY_PROVINCES) {
        expect(province.districts.length).toBeGreaterThan(0);
        for (const district of province.districts) {
          expect(isValidCoordinates(district.coords)).toBe(true);
        }
      }
    });
  });
});
