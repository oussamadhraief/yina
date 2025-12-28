export class FaviconBadge {
  private static canvas: HTMLCanvasElement | null = null;
  private static originalFavicon: string = '';
  private static badgeCount: number = 0;

  static initialize() {
    if (typeof window === 'undefined') return;

    const favicon = document.querySelector<HTMLLinkElement>('link[rel*="icon"]');
    if (favicon) {
      this.originalFavicon = favicon.href;
    }
  }

  static setBadge(count: number) {
    if (typeof window === 'undefined') return;

    this.badgeCount = count;

    if (count === 0) {
      this.clearBadge();
      this.updateTitle();
      return;
    }

    this.drawBadge(count);
    this.updateTitle(count);
  }

  private static drawBadge(count: number) {
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.width = 32;
      this.canvas.height = 32;
    }

    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, 32, 32);

    // Draw a simple circle for the favicon base
    ctx.fillStyle = '#6366f1'; // Primary color
    ctx.beginPath();
    ctx.arc(16, 16, 14, 0, 2 * Math.PI);
    ctx.fill();

    // Draw badge circle
    ctx.fillStyle = '#ef4444'; // Red
    ctx.beginPath();
    ctx.arc(24, 8, 8, 0, 2 * Math.PI);
    ctx.fill();

    // Draw count text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = count > 9 ? '9+' : count.toString();
    ctx.fillText(text, 24, 8);

    // Update favicon
    this.updateFavicon(this.canvas.toDataURL());
  }

  private static clearBadge() {
    if (this.originalFavicon) {
      this.updateFavicon(this.originalFavicon);
    }
  }

  private static updateFavicon(url: string) {
    let favicon = document.querySelector<HTMLLinkElement>('link[rel*="icon"]');
    
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }

    favicon.href = url;
  }

  private static updateTitle(count?: number) {
    const baseTitle = 'SyncCall - Modern Video Chat & Messaging';
    
    if (count && count > 0) {
      document.title = `(${count}) ${baseTitle}`;
    } else {
      document.title = baseTitle;
    }
  }

  static increment() {
    this.setBadge(this.badgeCount + 1);
  }

  static decrement() {
    if (this.badgeCount > 0) {
      this.setBadge(this.badgeCount - 1);
    }
  }

  static clear() {
    this.setBadge(0);
  }

  static getCount(): number {
    return this.badgeCount;
  }
}

// Initialize on load
if (typeof window !== 'undefined') {
  FaviconBadge.initialize();
  
  // Clear badge when window gets focus
  window.addEventListener('focus', () => {
    FaviconBadge.clear();
  });
}
