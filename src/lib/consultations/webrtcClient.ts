export type WebRtcConnectionState =
  | "idle"
  | "signaling_not_configured"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "failed"
  | "ended";

export interface WebRtcClientOptions {
  readonly iceServers: readonly RTCIceServer[];
  readonly hasSignalingProvider: boolean;
  readonly onStateChange: (state: WebRtcConnectionState) => void;
  readonly onRemoteStream?: (stream: MediaStream) => void;
}

const MAX_RECONNECT_ATTEMPTS = 3;

/**
 * Clean browser WebRTC peer connection wrapper ready for external telemedicine
 * signaling (e.g. LiveKit, Daily, Twilio Video, or a custom WSS signaling server).
 * Never fabricates a remote doctor stream when no signaling provider is connected.
 */
export class WebRTCConsultationClient {
  private peer: RTCPeerConnection | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly options: WebRtcClientOptions;

  constructor(options: WebRtcClientOptions) {
    this.options = options;
  }

  public start(localStream: MediaStream | null): void {
    if (!this.options.hasSignalingProvider) {
      this.options.onStateChange("signaling_not_configured");
      return;
    }

    if (typeof window === "undefined" || typeof RTCPeerConnection === "undefined") {
      this.options.onStateChange("failed");
      return;
    }

    this.disposePeerOnly();
    this.reconnectAttempts = 0;
    this.options.onStateChange("connecting");

    const peer = new RTCPeerConnection({
      iceServers: [...this.options.iceServers],
    });
    this.peer = peer;

    if (localStream) {
      for (const track of localStream.getTracks()) {
        peer.addTrack(track, localStream);
      }
    }

    peer.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (remoteStream && this.options.onRemoteStream) {
        this.options.onRemoteStream(remoteStream);
      }
    };

    peer.onconnectionstatechange = () => {
      switch (peer.connectionState) {
        case "connected":
          this.reconnectAttempts = 0;
          this.options.onStateChange("connected");
          break;
        case "connecting":
          this.options.onStateChange("connecting");
          break;
        case "disconnected":
          this.scheduleReconnect();
          break;
        case "failed":
          this.scheduleReconnect();
          break;
        case "closed":
          this.options.onStateChange("ended");
          break;
        default:
          break;
      }
    };
  }

  public triggerManualReconnect(): void {
    if (!this.options.hasSignalingProvider) {
      this.options.onStateChange("signaling_not_configured");
      return;
    }
    if (!this.peer) return;
    this.options.onStateChange("reconnecting");
    try {
      this.peer.restartIce();
    } catch {
      this.options.onStateChange("failed");
    }
  }

  private scheduleReconnect(): void {
    if (!this.peer) return;
    if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      this.options.onStateChange("failed");
      return;
    }

    this.reconnectAttempts += 1;
    this.options.onStateChange("reconnecting");

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    const delayMs = this.reconnectAttempts * 1500;
    this.reconnectTimer = setTimeout(() => {
      if (!this.peer) return;
      try {
        this.peer.restartIce();
      } catch {
        this.options.onStateChange("failed");
      }
    }, delayMs);
  }

  private disposePeerOnly(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.peer) {
      this.peer.ontrack = null;
      this.peer.onconnectionstatechange = null;
      try {
        this.peer.close();
      } catch {
        // Ignore close errors during cleanup
      }
      this.peer = null;
    }
  }

  public dispose(): void {
    this.disposePeerOnly();
    this.options.onStateChange("ended");
  }
}
