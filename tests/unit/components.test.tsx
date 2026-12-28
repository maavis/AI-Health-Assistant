import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MedicalDisclaimerBanner } from "@/components/chat/MedicalDisclaimerBanner";
import { EmergencyAlertCard } from "@/components/emergency/EmergencyAlertCard";

describe("Safety & Accessibility UI Components", () => {
  it("renders EmergencyAlertCard with assertive alert role, 112 link, nearby ER link, and non-diagnostic notice", () => {
    const onDismiss = vi.fn();
    render(
      <EmergencyAlertCard
        matchedCategories={["CHEST_PAIN_CARDIAC"]}
        sourceLabel="Yazılı mesaj kontrolü"
        nearbyFacilitiesHref="/facilities?category=emergency"
        onDismiss={onDismiss}
      />,
    );

    const alertRegion = screen.getByRole("alert");
    expect(alertRegion).toHaveAttribute("aria-live", "assertive");
    expect(
      screen.getByText(/Acil Tıbbi Değerlendirme Uyarısı — Türkiye 112/i),
    ).toBeInTheDocument();

    const callLink = screen.getByRole("link", {
      name: /112 Acil Çağrı Merkezi'ni Ara/i,
    });
    expect(callLink).toHaveAttribute("href", "tel:112");

    const nearbyLink = screen.getByRole("link", {
      name: /En Yakın Acil Servisleri Gör/i,
    });
    expect(nearbyLink).toHaveAttribute("href", "/facilities?category=emergency");

    expect(
      screen.getByText(/tıbbi teşhis veya tedavi önerisi değildir/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Acil durum yok, belirtimi detaylandıracağım/i,
      }),
    );
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("returns null when EmergencyAlertCard receives no valid categories", () => {
    const { container } = render(<EmergencyAlertCard matchedCategories={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders MedicalDisclaimerBanner with non-diagnostic notice, non-guarantee disclaimer, and 112 link", () => {
    render(<MedicalDisclaimerBanner />);

    expect(screen.getByRole("note")).toBeInTheDocument();
    expect(
      screen.getByText(/tıbbi teşhis veya tedavi yerine geçmez/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Acil durum uyarısının görünmemesi/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Acil Durum: 112/i })).toHaveAttribute(
      "href",
      "tel:112",
    );
  });
});
