import { SocketEvent, SocketMessage } from '../types';

/**
 * ARCHITECTURE NOTE:
 * In a real production environment, this file would be replaced by 'socket.io-client'.
 * The backend would be Node.js + Redis (Adapter) to handle 500+ concurrent connections.
 * 
 * SCALABILITY (Thundering Herd):
 * 1. Connection Spikes: Use a load balancer (Nginx/HAProxy) with 'least_conn' strategy.
 * 2. Socket.io Handshake: Configure 'randomizationFactor' in reconnection logic on the client
 *    to prevent all 500 clients from retrying simultaneously.
 * 3. Redis Adapter: Distribute socket processes across multiple CPU cores/servers.
 * 
 * CURRENT IMPLEMENTATION:
 * We use 'BroadcastChannel' to simulate WebSocket behavior across browser tabs (Host vs Players)
 * without needing a running backend server.
 */

type Listener = (payload: any) => void;

class MockSocketService {
  private channel: BroadcastChannel;
  private listeners: Map<SocketEvent, Set<Listener>>;
  private userId: string;

  constructor() {
    this.channel = new BroadcastChannel('quiz_game_channel');
    this.listeners = new Map();
    this.userId = crypto.randomUUID();

    this.channel.onmessage = (event) => {
      const message: SocketMessage = event.data;
      this.handleMessage(message);
    };
  }

  // Identify this client instance
  public getMyId(): string {
    return this.userId;
  }

  // Simulate emitting an event to the "Server" (which is broadcast to everyone in this peer-to-peer demo)
  public emit(event: SocketEvent, payload: any) {
    const message: SocketMessage = {
      type: event,
      payload: payload,
      senderId: this.userId
    };
    // Broadcast to others
    this.channel.postMessage(message);
    // Loopback for local handling (optional, but good for consistent logic if we acted as server)
    // However, usually we want to wait for server confirmation. 
    // In this peer model, Host emits "GAME_STARTED" -> Players receive it.
    // If Player emits "JOIN", Host receives it.
  }

  public on(event: SocketEvent, callback: Listener) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);
  }

  public off(event: SocketEvent, callback: Listener) {
    this.listeners.get(event)?.delete(callback);
  }

  private handleMessage(message: SocketMessage) {
    // In a real app, client filters messages meant for them.
    // Here, we just dispatch to listeners.
    const listeners = this.listeners.get(message.type);
    if (listeners) {
      listeners.forEach(callback => callback(message.payload));
    }
  }
}

export const socketService = new MockSocketService();
