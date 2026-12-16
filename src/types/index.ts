export type StatusVariant = "active" | "planned" | "neutral";

export interface InfrastructureItem {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly status: StatusVariant;
  readonly statusLabel: string;
}

export interface DirectoryEntry {
  readonly path: string;
  readonly purpose: string;
}

