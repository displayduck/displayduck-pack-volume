import { signal, Widget, type WidgetConfigValues, type WidgetEventDetail, type WritableSignal } from '@displayduck/base';

type AudioDevice = {
  id: string;
  name: string;
  displayName: string;
  nameBadge: string | null;
  volumePercent: number;
  isMuted: boolean;
};

type VolumeConfig = WidgetConfigValues & {
  vendor?: string;
  orientation?: 'horizontal' | 'vertical';
  regexFilter?: string;
};

export class DisplayDuckWidget extends Widget<VolumeConfig> {
  public readonly audioDevices: WritableSignal<AudioDevice[]> = signal([]);

  private latestDevices: unknown[] = [];
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private previousConfig: VolumeConfig = {};

  public onInit(): void {
    this.previousConfig = this.config;

    this.on('input', '[data-volume-device-id]', (detail: WidgetEventDetail) => {
      const deviceId = detail.dataset['volumeDeviceId'] ?? '';
      this.setVolume(deviceId, detail.value ?? '0');
    });
    this.on('click', '[data-mute-device-id]', (detail: WidgetEventDetail) => {
      void this.toggleMute(detail.dataset['muteDeviceId'] ?? '');
    });

    void this.refreshDevices();
    this.pollTimer = setInterval(() => void this.refreshDevices(), 1000);
  }

  public onUpdate(): void {
    const previous = this.previousConfig;
    const next = this.config;
    this.previousConfig = next;
    if (
      previous.vendor !== next.vendor
      || previous.orientation !== next.orientation
      || previous.regexFilter !== next.regexFilter
    ) {
      void this.refreshDevices();
    } else {
      this.setDevices(this.latestDevices);
    }
  }

  public onDestroy(): void {
    if (this.pollTimer !== null) clearInterval(this.pollTimer);
  }

  private async refreshDevices(): Promise<void> {
    try {
      const devices = await this.audio.listDevices(this.getVendor());
      this.setDevices(devices);
    } catch (error) {
      console.error('[DisplayDuck Volume] failed to load audio devices', error);
      this.audioDevices.set([]);
    }
  }

  private setVolume(deviceId: string, volumePercent: number | string): void {
    if (!deviceId) return;
    const parsed = typeof volumePercent === 'string' ? Number.parseInt(volumePercent, 10) : volumePercent;
    const volume = Number.isFinite(parsed) ? Math.max(0, Math.min(100, Math.round(parsed))) : 0;
    this.audioDevices.update((devices) => devices.map((device) =>
      device.id === deviceId ? { ...device, volumePercent: volume } : device));

    void this.audio.setVolume(this.getVendor(), deviceId, volume).catch((error) => {
      console.error(`[DisplayDuck Volume] failed to set volume for ${deviceId}`, error);
      void this.refreshDevices();
    });
  }

  private async toggleMute(deviceId: string): Promise<void> {
    const target = this.audioDevices().find((device) => device.id === deviceId);
    if (!target) return;
    const muted = !target.isMuted;
    this.audioDevices.update((devices) => devices.map((device) =>
      device.id === deviceId ? { ...device, isMuted: muted } : device));

    try {
      await this.audio.setMuted(this.getVendor(), deviceId, muted);
    } catch (error) {
      console.error(`[DisplayDuck Volume] failed to toggle mute for ${deviceId}`, error);
      void this.refreshDevices();
    }
  }

  private setDevices(devices: unknown[]): void {
    this.latestDevices = devices;
    const regex = this.isMixerVendor() ? null : this.getDeviceRegexFilter();
    const normalized = devices
      .filter((device) => this.matchesDeviceFilter((device as any)?.name, regex))
      .map((device: any): AudioDevice => {
        const cleanedName = this.getDisplayDeviceName(device?.name, regex);
        const split = this.splitDisplayName(cleanedName);
        return {
          id: String(device?.id ?? ''),
          name: cleanedName,
          displayName: split.displayName,
          nameBadge: split.badge,
          volumePercent: Number.isFinite(device?.volumePercent) ? Number(device.volumePercent) : 0,
          isMuted: Boolean(device?.isMuted),
        };
      })
      .filter((device) => device.id.length > 0);
    this.audioDevices.set(normalized);
  }

  private getDeviceRegexFilter(): RegExp | null {
    const pattern = String(this.config.regexFilter ?? '').trim();
    if (!pattern) return null;
    try { return new RegExp(pattern, 'i'); }
    catch (error) {
      console.warn(`[DisplayDuck Volume] invalid device regex: ${pattern}`, error);
      return null;
    }
  }

  private matchesDeviceFilter(name: unknown, filter: RegExp | null): boolean {
    return !filter || filter.test(String(name ?? ''));
  }

  private getDisplayDeviceName(value: unknown, filter: RegExp | null): string {
    const raw = String(value ?? '').trim();
    if (!raw || !filter) return raw;
    const cleaned = raw.replace(new RegExp(filter.source, 'gi'), '')
      .replace(/\s{2,}/g, ' ').replace(/^[\s\-:|–—]+|[\s\-:|–—]+$/g, '').trim();
    return cleaned || raw;
  }

  private splitDisplayName(name: string): { displayName: string; badge: string | null } {
    const match = name.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
    return match
      ? { displayName: match[1].trim() || name, badge: match[2].trim() || null }
      : { displayName: name, badge: null };
  }

  private getVendor(): string {
    return String(this.config.vendor ?? 'System').trim();
  }

  private isMixerVendor(): boolean {
    return this.getVendor().toLowerCase() === 'mixer';
  }
}
