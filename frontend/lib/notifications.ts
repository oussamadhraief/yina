import { AudioManager } from './audio-manager';
import { FaviconBadge } from './favicon-badge';

export class NotificationManager {
  private static permission: NotificationPermission = 'default';

  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Browser does not support notifications');
      return false;
    }

    if (this.permission === 'granted') {
      return true;
    }

    try {
      this.permission = await Notification.requestPermission();
      return this.permission === 'granted';
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      return false;
    }
  }

  static async showNotification(
    title: string,
    options?: {
      body?: string;
      icon?: string;
      tag?: string;
      data?: any;
      requireInteraction?: boolean;
    }
  ) {
    if (this.permission !== 'granted') {
      const granted = await this.requestPermission();
      if (!granted) return null;
    }

    try {
      const notification = new Notification(title, {
        icon: options?.icon || '/icon.svg',
        badge: '/icon.svg',
        ...options,
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      return notification;
    } catch (error) {
      console.error('Failed to show notification:', error);
      return null;
    }
  }

  static showMessageNotification(senderName: string, message: string, roomId: string) {
    AudioManager.playMessageSound();
    FaviconBadge.increment();
    
    return this.showNotification(`New message from ${senderName}`, {
      body: message,
      tag: `message-${roomId}`,
      data: { type: 'message', roomId },
    });
  }

  static showCallNotification(callerName: string, callType: 'audio' | 'video', callId: string) {
    AudioManager.playIncomingCallRing();
    FaviconBadge.increment();
    
    return this.showNotification(`Incoming ${callType} call`, {
      body: `${callerName} is calling you`,
      tag: `call-${callId}`,
      data: { type: 'call', callId, callType },
      requireInteraction: true,
    });
  }

  static showFriendRequestNotification(senderName: string, requestId: string) {
    AudioManager.playNotificationSound();
    FaviconBadge.increment();
    
    return this.showNotification('New friend request', {
      body: `${senderName} sent you a friend request`,
      tag: `friend-request-${requestId}`,
      data: { type: 'friend-request', requestId },
    });
  }
}
