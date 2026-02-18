const ALARM_NAME = 'quote';

interface Quote {
  id: string;
  text: string;
  author?: string;
}

interface Settings {
  quotes: Quote[];
  interval: number;
  customInterval: number;
  enabled: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  quotes: [],
  interval: 60,
  customInterval: 30,
  enabled: false,
};

async function getSettings(): Promise<Settings> {
  const result: { settings?: Settings } = await browser.storage.local.get('settings');
  return result.settings || DEFAULT_SETTINGS;
}

function getEffectiveInterval(settings: Settings): number {
  return settings.interval === -1 ? settings.customInterval : settings.interval;
}

async function createAlarm() {
  const settings = await getSettings();
  
  // Clear existing alarm
  await browser.alarms.clear(ALARM_NAME);
  
  if (settings.enabled && settings.quotes.length > 0) {
    const intervalMinutes = getEffectiveInterval(settings);
    console.log(`Alarm created: every ${intervalMinutes} minutes`);
    browser.alarms.create(ALARM_NAME, {
      delayInMinutes: intervalMinutes,
      periodInMinutes: intervalMinutes,
    });
  } else {
    console.log('Alarm cleared: reminders disabled or no quotes');
  }
}

async function showRandomQuote() {
  const settings = await getSettings();
  
  if (!settings.enabled || settings.quotes.length === 0) {
    return;
  }
  
  const randomIndex = Math.floor(Math.random() * settings.quotes.length);
  const quote = settings.quotes[randomIndex];
  
  try {
    const notificationId = await browser.notifications.create({
      type: 'basic',
      iconUrl: browser.runtime.getURL('/icon/128.png'),
      title: quote.author || 'Quote',
      message: quote.text,
    });
    console.log('Notification created with ID:', notificationId, 'Quote:', quote.text);
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
}

export default defineBackground(() => {
  console.log('Quote Reminder background started', { id: browser.runtime.id });
  
  // Listen for alarm
  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) {
      showRandomQuote();
    }
  });
  
  // Listen for settings changes to update alarm
  browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes.settings) {
      console.log('Settings changed, updating alarm...');
      createAlarm();
    }
  });
  
  // Create initial alarm on startup
  createAlarm();
});
