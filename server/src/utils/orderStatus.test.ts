import { describe, it, expect } from "vitest";
import { allowedNextStatuses, canChangeStatus } from "./orderStatus";

describe("order status rules", () => {
  it("lets a paid order be shipped", () => {
    expect(canChangeStatus("PAID", "SHIPPED")).toBe(true);
  });

  it("lets a shipped order be delivered", () => {
    expect(canChangeStatus("SHIPPED", "DELIVERED")).toBe(true);
  });

  it("does not skip from paid straight to delivered", () => {
    expect(canChangeStatus("PAID", "DELIVERED")).toBe(false);
  });

  it("does not let an order go backwards", () => {
    expect(canChangeStatus("DELIVERED", "SHIPPED")).toBe(false);
  });

  it("does not cancel an order that already shipped", () => {
    expect(canChangeStatus("SHIPPED", "CANCELED")).toBe(false);
  });

  it("does not ship an unpaid order", () => {
    expect(canChangeStatus("PENDING", "SHIPPED")).toBe(false);
  });

  it("treats delivered and canceled as final", () => {
    expect(allowedNextStatuses("DELIVERED")).toEqual([]);
    expect(allowedNextStatuses("CANCELED")).toEqual([]);
  });

  it("rejects a made-up status", () => {
    expect(canChangeStatus("PAID", "LOST_IN_SPACE")).toBe(false);
  });
});
