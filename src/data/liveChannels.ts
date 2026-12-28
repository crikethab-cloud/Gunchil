export type LiveCategoryKey =
  | 'bangladesh'
  | 'indian_bangla'
  | 'sports'
  | 'movies'
  | 'entertainment'
  | 'music'
  | 'international'
  | 'documentaries'
  | 'kids'
  | 'pakistani'
  | 'religious';

export interface LiveCategoryMeta {
  key: LiveCategoryKey;
  label: string;
}

export interface LiveChannel {
  id: string;
  name: string;
  category: LiveCategoryKey;
  logo: string;
  /** Obfuscated HLS stream source tokens decoded only in memory at playback time. */
  s: string[];
}

export const LIVE_CATEGORIES: LiveCategoryMeta[] = [
  { key: 'bangladesh', label: 'বাংলাদেশ' },
  { key: 'indian_bangla', label: 'ভারতীয় বাংলা' },
  { key: 'sports', label: 'খেলাধুলা' },
  { key: 'movies', label: 'মুভি' },
  { key: 'entertainment', label: 'বিনোদন' },
  { key: 'music', label: 'সংগীত' },
  { key: 'international', label: 'আন্তর্জাতিক' },
  { key: 'documentaries', label: 'ডকুমেন্টারি' },
  { key: 'kids', label: 'কিডস' },
  { key: 'pakistani', label: 'পাকিস্তানি' },
  { key: 'religious', label: 'ধর্মীয়' },
];

const _K = 'GANGCHIL_LIVE_V1';

/**
 * Decodes channel stream tokens strictly in memory when initializing HLS playback.
 * Stream URLs are never rendered to the DOM or exposed in error messages.
 */
export function resolveChannelSources(channel: LiveChannel): string[] {
  const out: string[] = [];
  for (const token of channel.s) {
    try {
      const bin = atob(token);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i) ^ _K.charCodeAt(i % _K.length);
      }
      const url = new TextDecoder().decode(bytes);
      if (/^https:\/\//i.test(url)) {
        out.push(url);
      }
    } catch {
      // Skip malformed token silently
    }
  }
  return out;
}

export const LIVE_CHANNELS: LiveChannel[] = [
  {
    "id": "bangladesh-asiantv",
    "name": "Asian TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/asian-tv.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoID0uIiYWOCliJGUwZw=="
    ]
  },
  {
    "id": "bangladesh-atnbangla",
    "name": "ATN Bangla",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/atn-bangla.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDdFKSMqantlJj44YjoiNzo3XGg1PCYgIzphKX0oZ2oyOV8obyN0NnA="
    ]
  },
  {
    "id": "bangladesh-atnbanglauk",
    "name": "ATN Bangla UK",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/atn-bangla-uk.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAtPTgnPjhWKyA7LG4nLypxPz0kID47HjctLz4vITo4cSF6I30=",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbi8zLSooIjggKCMucjlXIW89MzEtKCFwPCU3PDM/QjNvI3Q2cA==",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDdFKSMvKSQkKDk0YSYwI3ElRTUkLypsOCUtJiAgJTFxOwIyeQ=="
    ]
  },
  {
    "id": "bangladesh-aynatv",
    "name": "Ayna TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ayna-tv.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDdIKSBgNDc6LC0yYz0kJDw9Qmo3fyZyZyQjMSNnO3Yqbg=="
    ]
  },
  {
    "id": "bangladesh-banglatv",
    "name": "Bangla TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bangla-tv-9e5f3366c8.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoIy8pJCQoEys6Fj4hcTsCMnk="
    ]
  },
  {
    "id": "bangladesh-bijoytv",
    "name": "Bijoy TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bijoy-tv.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoIyctLDEWOCliJGUwZw=="
    ]
  },
  {
    "id": "bangladesh-boishakhitv",
    "name": "Boishakhi TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/boishakhi-tv.png",
    "s": [
      "LzU6NzByZmM9IyAlLT49WS5vPSgtKTsuPiIuOiQrIB8kLiNoIScgPzctIj4scDReLjImJiggIDgpYyA4ITouHypyO38="
    ]
  },
  {
    "id": "bangladesh-btvnational",
    "name": "BTV National",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/btv-national-2db28e10.png",
    "s": [
      "LzU6NzByZmMxJygwKD0zRi4nKGkkOCooMWInMzFwIlgrJBF1bCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "bangladesh-btvnews",
    "name": "BTV News",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/btv-news-ebbebf7ffd6cc8116fbe.png",
    "s": [
      "LzU6NzByZmM9KGQiM3ElXGosISkqOjwgciU6OiQye0M0bzkoMSMsPixiLTMzcDRFMR4gIjQ7ZiUxKCwuazJlRH8="
    ]
  },
  {
    "id": "bangladesh-channel52",
    "name": "Channel 52",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/channel-52.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoIiYmLSYsIAB1Zzt2Km4=",
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoIiYmLSYsIAB9Fj4hcTsCMnk=",
      "LzU6NzByZmMrOjozK2l4UD4vLyg3PGcvMCFmNS0+OF8iLXt1bCEnKDo0Zzt2Km4="
    ]
  },
  {
    "id": "bangladesh-channel9",
    "name": "Channel 9",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/channel-9.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoIiYmLSYsIAB1Zzt2Km4=",
      "LzU6NzByZmMxJygwKD0zRi4nKGkkOCooMWInMzFwIlgrJBFwbHl5dG88Zzt2Km4=",
      "LzU6NzByZmMxJygwKD0zRi4nKGkkOCooMWInMzFwIlgrJBFwbCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "bangladesh-channeleurope",
    "name": "Channel Europe",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/channel-europe-c8db0338dc.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4Ui8gICkmJCw5LSM5MzEpNF4/LSEpJycnYjwjZyMucDpYMSRhJCspJyI6ICwjNzAmVGgiJjItIyUlLDgWIXBoZAN/dXhyd2Ykfyp0"
    ]
  },
  {
    "id": "bangladesh-channeli",
    "name": "Channel I",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/channel-i.png",
    "s": [
      "LzU6NzByZmMxJygwKD0zRi4nKGkkOCooMWInMzFwIlgrJBFybCUoPyspO3gobCMJ",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDVZJi8gIi8hZHRyIzsxaywiQyIgI2g3OigvND9kIHQ+Zx4qLiAobSV6OWc="
    ]
  },
  {
    "id": "bangladesh-channels",
    "name": "Channel S",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/channel-s-bangladesh.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoIiYmLSYsIAA/Fj4hAGEDd24nKSctMWIyfzxu",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbi0vIiYnKTM/ZyUxLTNQKm4+KyIxJSUsOGc7dipu",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAvITcrMTNdNG89MzEtKCFwICAgIHI5QyAoIGggICgiMSklJWssIkMiICNoMyQoNTMlOiJrMmVEfw=="
    ]
  },
  {
    "id": "bangladesh-channelsuk",
    "name": "Channel S UK",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/channel-s-uk.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAvISUwNDlXIW89MzEtKCFwICAgIHI5QyAoIGggIDo5NCMvMGssIkMiICNoICA8IjQ/Zzt2Km4=",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAYzwkOiMuMDBXaTI6NSYpJGMvICgvKTYlRWksfTJ7",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAvISUwNDlXIW89MzEtKCFwPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "bangladesh-communitytv",
    "name": "Community TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/community-tv.png",
    "s": [
      "LzU6NzByZmM8KCd4NiskVCYsLSYwPGc0JjZmNTEpI0ImbicpJy0xYjkhOWJrMmVEfw=="
    ]
  },
  {
    "id": "bangladesh-dbcnews",
    "name": "DBC News",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dbc-news.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDJTJC8rMDBmOjgtKSg7aiskUCQqPWo1eSh9cCEmOCpxOwIyeQ=="
    ]
  },
  {
    "id": "bangladesh-deeptotv",
    "name": "Deepto TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/deepto-tv.png",
    "s": [
      "LzU6NzByZmMxJygwKD0zRi4nKGkkOCooMWInMzFwIlgrJBFxbCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "bangladesh-deshbanglatv",
    "name": "Desh Bangla TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/desh-bangla-tv.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDJUNCksJi0vJS0rOmclMS0zUCpuOjUiKyI/cjp4N3RwO14pLmAqcD1x"
    ]
  },
  {
    "id": "bangladesh-deshebideshe",
    "name": "Deshe Bideshe",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/deshe-bideshe.png",
    "s": [
      "LzU6NzByZmM7Lio3Kz4yUGkyISkiOistMSslNzEpeFIoLGEjJjshKT0lLTM2NzMeIyM6MWwhJyg6NGc7dipu",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDJUNCkrJSosLD83KWclMS0zUCpuOjUiKyI/cjp4N3RwO14pLmAqcD1x"
    ]
  },
  {
    "id": "bangladesh-deshitv",
    "name": "Deshi TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/deshi-tv.png",
    "s": [
      "LzU6NzByZmM7KTo+LCsgHyMkPS8qPD9+a2InMzFwOlgxJGEqOhs9PjotJHk1MzdIKyg9M20lejln"
    ]
  },
  {
    "id": "bangladesh-doyeltv",
    "name": "Doyel TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/doyel-tv.png",
    "s": [
      "LzU6NzByZmNsKH1gMnEyXj4kIjM1ZiojMmMkMyg5JR4mIH0mIn4ve3IpKmd3cmIAJnNjf3JwemE+dHBnIG5jBiUjKH9tJXo5Zw=="
    ]
  },
  {
    "id": "bangladesh-dtvusa",
    "name": "DTV USA",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dtv.png",
    "s": [
      "LzU6NzByZmM8KCd4ISsgRDQgYCQsJWYoKzpmIjc+NVo0bDh2InlmITAiJngobCMJ",
      "LzU6NzByZmM8KCd4ISsgRDQgYCQsJWYoKzpmPys7M0lpLH0yew=="
    ]
  },
  {
    "id": "bangladesh-ekattortv",
    "name": "Ekattor TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ekattor-tv.png",
    "s": [
      "LzU6NzByZmMxJygwKD0zRi4nKGkkOCooMWInMzFwIlgrJBF2bCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "bangladesh-gseriesdrama",
    "name": "G Series Drama",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/g-series-drama.png",
    "s": [
      "LzU6NzByZmMpIy0ld3E3SCkgITM3ZiojMmMuJSAtP1Q0BTwmLilmOC0tKj02ciAAJnBhKiwmJmIrP2c7dipu",
      "LzU6NzByZmMpIy0ld3E3SCkgITM3ZiojMmMuJSAtP1Q0BTwmLilmJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "bangladesh-gtv",
    "name": "G TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/g-tv.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbikmOSErKCViOiI3OjdcaC0nMSZlJj44JSd5Ij4sWCUlNGkwPDspPiFmNS0qOFo0byN0NnA=",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbikmOSErKCViOiI3OjdcaDEiJjokID8rYiRlMGc=",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnArKCwsPTJLaTI6NSYpJGMzJT8zaDAkVi4vYSAiMiAuOzZnJTEtM1Aqbj4rIjElJSw4Zzt2Km4="
    ]
  },
  {
    "id": "bangladesh-iontvuk",
    "name": "iON TV UK",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ion-tv-uk.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbicoLTw/OTRiOiI3OjdcaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "bangladesh-jagonews24",
    "name": "Jago News 24",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/jago-news-24.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbiQmJCcnKSg/e2JrLCJDIiAjaC8hPylyIzsxLDF5WyYmISkmPzp+a2I6Ijc6N1xoIiYyLSM6YjJ/PG4=",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAmKDEqMTNGNHN6aTA8Oyk+IWYmKT4vXS4yOmkuezx0",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbiQmJCcnKSg/e2JrLCJDIiAjaDMkKDUzJToiazJlRH8="
    ]
  },
  {
    "id": "bangladesh-jalshabanglabd",
    "name": "Jalsha Bangla BD",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/jalsha-bangla-bd.png",
    "s": [
      "LzU6NzByZmM7JTo+ay85QygyJmkgJyRiPShmPikseVsmLT0vIiooIjggKHgobCMJ"
    ]
  },
  {
    "id": "bangladesh-jamunatv",
    "name": "Jamuna TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/jamuna-tv.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoKy8qNiYoEys6Zzt2Km4="
    ]
  },
  {
    "id": "bangladesh-jonmobhumitv",
    "name": "Jonmo Bhumi TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/jonmo-bhumi-tv.png",
    "s": [
      "LzU6NzByZmM1OD8lazE1UDUkYCsqPixjGDYnJH1rAV4tdhsCOi16Aw8aLAE0bRBeNSMhEAIvLRpwJiY4KDA0WTIsJzM1Zjo4LSkoO2orJFAkKj1qNXkofXAhJjgqcTsCMnk="
    ]
  },
  {
    "id": "bangladesh-maasrangatv",
    "name": "Maasranga TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/maasranga-tv.png",
    "s": [
      "LzU6NzByZmMxJygwKD0zRi4nKGkkOCooMWInMzFwIlgrJBFzbCUoPyspO3gobCMJ",
      "LzU6NzByZmMyOD94Nio4QSskNmkvIT8pcAEIFxYNF38AAGEuLSwsNHEheiN9"
    ]
  },
  {
    "id": "bangladesh-matribhumitv",
    "name": "Matribhumi TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/matri-bhumi-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zay86UD4sLz9tJCA6OmMkNzEtP1MvNCMubCEnKDo0Zzt2Km4=",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDtQMzMnJSs9JCUrOmclMS0zUCpuPisiMSUlLDhnO3Yqbg=="
    ]
  },
  {
    "id": "bangladesh-mohonatv",
    "name": "Mohona TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mohona-tv-a1da8879e5.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoLCEvLCYoEys6Zzt2Km4="
    ]
  },
  {
    "id": "bangladesh-musicbangla",
    "name": "Music Bangla",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/music-bangla.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDtENCgtJSImLiA+fnlkcHElRTUkLypsPDstPCc6ezNuNwBoLCEpLGYkfyp0",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDtENCgtJSImLiA+fnlkcHElRTUkLypsOCUtJiAgJTFxOwIyeQ=="
    ]
  },
  {
    "id": "bangladesh-news24",
    "name": "News 24",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/news-24.png",
    "s": [
      "LzU6NzByZmM+IS5ndmliAmogIyBye394bC94eyQyMUErNX53cn5nPDMtMDkwK3hfKDZ9aSIlKCs2Yj0gaislHCI0YzByZSd+cDwlNzwzP0Izbi8qJHl6emt/ZDcoOGcCcXV9JHJlKCE4PCUidW9nB2gxIiY6JCA/K2IkZTBn"
    ]
  },
  {
    "id": "bangladesh-nexustv",
    "name": "Nexus TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nexus-tv.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoLys/NjsWOCliJGUwZw=="
    ]
  },
  {
    "id": "bangladesh-nrbtv",
    "name": "NRB TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nrb-tv.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbiA1IWUsOXE/PSQgPjseNy0vPi8hOjhxIXojfQ==",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDhDJWwrMm07PT46LSR5NTM3SCsoPTNtJXo5Zw=="
    ]
  },
  {
    "id": "bangladesh-ntveurope",
    "name": "NTV Europe",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ntv-europe.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAiPSAwNGYBdHJ8dXJ5Zz8rPiw3KHA6WDEkYygxLyAicCI9IDA0ZgF0cnx1cnlnPys+LDcocDVZMi8lNG0lejln",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAiPSAwNGYBdHJ8dXJ5Zz8rPiw3KHAmXSY4Ii4wPGchbDlx"
    ]
  },
  {
    "id": "bangladesh-rajdhanitv",
    "name": "Rajdhani TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rajdhani-tv.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMy8tJyAoIjYTPSBrMmVEfw==",
      "LzU6NzByZmMsODszJDJ4Qi8gPC4iOjo5KSNnNSoyeVkrMnhoMSkjKDctJz8yOjQfKnI7fw==",
      "LzU6NzByZmMsODszJDJ4Qi8gPC4iOjo5KSNnNSoyeVkrMntoMSkjKDctJz8mPjRdIm8jdDZw"
    ]
  },
  {
    "id": "bangladesh-rtv",
    "name": "RTV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rtv.png",
    "s": [
      "LzU6NzByZmM1eicwMDgjWiQtYCAzKy0icSIsImorP10iHnhoLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cCRFMWw9IG07PT46LSR5LDEyVD9vI3Q2cA=="
    ]
  },
  {
    "id": "bangladesh-satv",
    "name": "SA TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sa-tv.png",
    "s": [
      "LzU6NzByZmMxJygwKD0zRi4nKGkkOCooMWInMzFwIlgrJBF0bCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "bangladesh-sangsadtv",
    "name": "Sangsad TV",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/btv-sangsad.png",
    "s": [
      "LzU6NzByZmM9KGQiM3ElXGosISkqOjwgciU6OiQye0M0bzkoMSMsPixiLTMzcDRFMR49LyImLj83LS15LDEyVD9vI3Q2cA=="
    ]
  },
  {
    "id": "bangladesh-shikortvcanada",
    "name": "Shikor TV Canada",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/shikor-tv-canada.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cCVZLiohNTc+Zz8rPiw3KHAiQyYiJTRuPngtbmMkOSsweFx0NHY="
    ]
  },
  {
    "id": "bangladesh-srk",
    "name": "SRK",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/srk.png",
    "s": [
      "LzU6NzByZmMsPiIiM3E4VDNuPTUoPD8kMz9mNSExOlgxJBE0MSM9OnEheiN9",
      "LzU6NzByZmMsPiI4Kig3QTdvICQiOixiMyU/M2osJFozNyYrMD8mKC0hZiU3NCJHaTI6NSYpJGMvICgvKTYlRWksfTJ7"
    ]
  },
  {
    "id": "bangladesh-timetelevision",
    "name": "Time Television",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/time-television.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbjouLi09Oio/KHg2KyRUJixhNy8pMCA2Pz14KGwjCQ=="
    ]
  },
  {
    "id": "bangladesh-timetelevision-2",
    "name": "Time Television",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/time-television.png",
    "s": [
      "LzU6NzByZmM8KCd4NiskVCYsLSYwPGc0JjZmIiwyM0UxbicpJy0xYjJ/PG4="
    ]
  },
  {
    "id": "bangladesh-vision24",
    "name": "Vision 24",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vision.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cCBYNCghKXF8Zz8rPiw3KHAiQyYiJTRuPngtbmMkOSsweFx0NHY="
    ]
  },
  {
    "id": "bangladesh-zeebangla",
    "name": "Zee Bangla",
    "category": "bangladesh",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zee-bangla.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoOysiHCooIjggKAkkajJLdjMsfzQ8fSE0ezl4KGwjCQ=="
    ]
  },
  {
    "id": "indian_bangla-bprimebangla",
    "name": "B Prime Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/b-prime-bangla.png",
    "s": [
      "LzU6NzByZmMtLSc3Jj40XSJvKjIgIy0iLGImJCJwFEE1KCMiISknKzMtZiI3PjVaNGw4diJ5ZiEwIiZ4KGwjCQ=="
    ]
  },
  {
    "id": "indian_bangla-banglaplus",
    "name": "Bangla Plus",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bangla-plus.png",
    "s": [
      "LzU6NzByZmMzJT8zaCwiQyIgI2k2PCItMy4mOCIweFIoLGEvLztmIDY6LDQkMTFdJjU4NDc6LC0yYiRlMGc="
    ]
  },
  {
    "id": "indian_bangla-bhichannel",
    "name": "BHI Channel",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bhi-channel.png",
    "s": [
      "LzU6NzByZmMsKTsgIC14XS43KysmLyA4Lz4meCwxeVMvKC0vIiYnKTNjKz4sPD5QKS8rK2whJyg6NGc7dipu"
    ]
  },
  {
    "id": "indian_bangla-ddbangla",
    "name": "DD Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-bangla.png",
    "s": [
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqaDBXcnYtJHp4fXo9eCpnfWc0BHYgfiN2eH8qbHosYSNwP18jJDYYcGYkfyp0",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqaDBXcnYtJHp4fXo9eCpnfWc0BHYgfiN2eH8qbHosYSNwP18jJDZpLns8dA==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQJwbiMmMDwsPnEheiN9"
    ]
  },
  {
    "id": "indian_bangla-ddtripura",
    "name": "DD Tripura",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-tripura.png",
    "s": [
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqamRTfnh2Inp9eHw7eHg1d2Y3VXUiKyQicCwtbChxYnxwP18jJDZpLns8dA==",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqamRTfnh2Inp9eHw7eHg1d2Y3VXUiKyQicCwtbChxYnxwP18jJDYYcGYkfyp0"
    ]
  },
  {
    "id": "indian_bangla-dhoommusic",
    "name": "Dhoom Music",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dhoom-music-576p-ba62bd030a.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10IysnJiFxPyQ/KXAmXSY4Ii4wPGchbDlx",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzdHhoLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH9+bmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "indian_bangla-enterr10bangla",
    "name": "Enterr10 Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/enter10-bangla.png",
    "s": [
      "LzU6NzByZmMzJT8zaD03XyAtL2kiIyghPiUzMyFxOFQzbiIuNS0oLi1jOSMncj9eJSAgIC8pIjxsPy8wajM/RyIeeXVzOGYvNzknPTZxOwIyeQ==",
      "LzU6NzByZmM+IS5mdGtiCWoyLyowPScrNiJkMysrM0M1cH4lIiYuID5hOjcoLCNfICggaiIsZCs4Yig7JDg/HzM3YTcvKTAgNj89eSQyMQF2dXp/bjsoISw5JzEsMXtUKTUrNTF5eS4+Ii46JHIlUCoyOykkISdjLyAoLyk2JUVpLH0yew==",
      "LzU6NzByZmMzJT8zaD03XyAtL2kiIyghPiUzMyFxOFQzbiIuNS0oLi1jOTokJjpYNDVgKnA9cQ=="
    ]
  },
  {
    "id": "indian_bangla-jhankartv",
    "name": "Jhankar TV",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/jhankar-tv.png",
    "s": [
      "LzU6NzByZmM7Lio3Kz4yUGkyISkiOistMSslNzEpeFIoLGEtKyknJz4+PSBqNSJHaCggIyYwZyFsOXE="
    ]
  },
  {
    "id": "indian_bangla-khushboobangla",
    "name": "Khushboo Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/khushboo-bangla.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzdn1oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspcgUPFhsBDhADHQAHHhh2CwBhLi0sLDRxIXojfQ=="
    ]
  },
  {
    "id": "indian_bangla-ktvbangla",
    "name": "KTV Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ktv-bangla.png",
    "s": [
      "LzU6NzByZmMsKTsgIC14XS43KysmLyA4Lz4meCwxbAh/eHdoNzogLjo4P3kxLT9TIjU4aComLSknYiRlMGc=",
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGo0IkclICAgLylmJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "indian_bangla-nktvbangla",
    "name": "NK TV Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nk-tv-bangla.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cX91bCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "indian_bangla-orangebanglatv",
    "name": "Orange Bangla TV",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/orange-bangla-tv.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzeHdoLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "indian_bangla-primetv",
    "name": "Prime TV",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ten-tv-prime.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cCZDLiwrMzVmOjgtKSg7aiskUCQqPWo1eSh9cCEmOCpxOwIyeQ=="
    ]
  },
  {
    "id": "indian_bangla-rplusgold",
    "name": "R Plus Gold",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/r-plus-gold.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1cn9oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMrJCw6IDg/RTczIWkqJmY8MTg/eTcvOkQ0LyswMHp9NGhjPSQkPD1Cajd/JnJnJCMxI2c7dipu",
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGotJl0yMikoLyxmJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "indian_bangla-ruposhibangla",
    "name": "Ruposhi Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ruposhi-bangla.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10NTY4KD83JSs3Kzg6UGkyIy4vZzkgPjUlPzYreFx0NHY=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cndoLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMyOSQidWp4RSYvKSg3PmclMWNxYQs6F30/cxwSEwkaBR0NBxEJHnlYKSUrP20lejln"
    ]
  },
  {
    "id": "indian_bangla-sangeetbangla",
    "name": "Sangeet Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sangeet-bangla.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH9+b2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB2dX1oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMyOSQidWp4RSYvKSg3PmclMWNxYQs6F30/cx0GDQ8MCQsOCBgCExceLi8qIjtmJH8qdA=="
    ]
  },
  {
    "id": "indian_bangla-sonarbangla",
    "name": "Sonar Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sonar-bangla.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4UDgAGEQoIAhgACHkWHht4EwABFQoPAAJwJScyICd4XHQ0dg==",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR0IDQkbDh4CDhoEcD9fIyQ2aS57PHQ="
    ]
  },
  {
    "id": "indian_bangla-sonyaath",
    "name": "Sony Aath",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-aath.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhcqfTQifiIzZidcdC02cjQXfn5vYyA4ITouHypyO38=",
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhcqfTQifiIzZidcdC02cjRmJH8qdA=="
    ]
  },
  {
    "id": "indian_bangla-starjalsha",
    "name": "Star Jalsha",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/star-jalsha.png",
    "s": [
      "LzU6NzByZmM8LT01LSomHz40PjcgLCdiMSk9eSQyN0soLzh1bHt/Yy8+LCAsOiEeNDUvNSkpJT83LWY7JCwiVDVuLS82JiIgNj89eChsIwk=",
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10NDcpOyY+IDo+JHElXC4tYSQrPScnMyU6Iho9Zwh1eX53c2Ykfyp0",
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10NDcpOyY+IDo+JHElXC4tYTcvKTAgNj89eChsIwk="
    ]
  },
  {
    "id": "indian_bangla-taratv",
    "name": "Tara TV",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tara-tv.png",
    "s": [
      "LzU6NzByZmMzKS4/MS8kXmkiIWkqJmY4Pj4oIjNwIlA1IDoxbDw7LTwnOnszbjcAaCwhKSxmJH8qdA==",
      "LzU6NzByZmMzKS4/MS8kXmkiIWkqJmY4Pj4oIjNwIlA1IDoxbCEnKDo0Zzt2Km4="
    ]
  },
  {
    "id": "indian_bangla-ubangla",
    "name": "U Bangla",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/u-bangla.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGoqNFApJiImbCEnKDo0Zzt2Km4="
    ]
  },
  {
    "id": "indian_bangla-zbmusic",
    "name": "ZB Music",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zb-music.png",
    "s": [
      "LzU6NzByZmMsKTsgIC14Sy4tIiYxKig+Ky1nNSoyeUslLDs0KitmJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "indian_bangla-zeebanglahd",
    "name": "Zee Bangla HD",
    "category": "indian_bangla",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zee-bangla.png",
    "s": [
      "LzU6NzByZmMzJT8zMSl4Qi8gIygtZSotPSAseCs6Igt/dXp0bBIMCXIOKDgiMzceLi8qIjtmJH8qdA=="
    ]
  },
  {
    "id": "sports-2tvsport",
    "name": "2TV Sport",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/2tv-1080p.png",
    "s": [
      "LzU6NzByZmMrOmc1ITF4STQmYCAmZy48PWF7IjNwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "sports-30agolfkingdom",
    "name": "30A Golf Kingdom",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/30a-golf-kingdom.png",
    "s": [
      "LzU6NzByZmNsfCh7MSl4UigsYSEmLS0/cDogMiQ+eVYoLShpLns8dA=="
    ]
  },
  {
    "id": "sports-aspor",
    "name": "A Spor",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/a-spor-537eb67565.png",
    "s": [
      "LzU6NzByZmMtIj0iMjI8Ui4vYDM2OiIiOjhnMzc8Ml9pLyszbCQqPDI6LDAnJjkeJjI+KDFnKD8vIzsJcWdmQWksfTJ7"
    ]
  },
  {
    "id": "sports-accdigitalnetwork",
    "name": "ACC Digital Network",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/acc-digital-network-dedd5c8f7f.png",
    "s": [
      "LzU6NzByZmMtLTA1KjJ7UCQiKiluLiA+Ojg/eCQyN1YubzoxbDglLSYgICUxcTsCMnk="
    ]
  },
  {
    "id": "sports-acetvsports",
    "name": "ACE TV Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ace-tv-4e1e9439edac46b8673d.png",
    "s": [
      "LzU6NzByZmM+IS5mdWpuBGogIyBzeHx0ai94ZmgsJl41NT0zMSErLTNhLDsgPnsEcnB3aTMkKDUwOT0lazE5RmkgIyYkIWc4KWM9JWg6IxwwcGMpcWc5ID41JT82K3lQKiZ+d3ZwfGEsPCYkMSwiQy4jLys3Pi8tLDhkNyY6IkdqMj4oMTw6OC0lKzcpOjtUJm4+KyIxJSUsOGc7dipu"
    ]
  },
  {
    "id": "sports-acisporttv",
    "name": "ACI Sport TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/aci-sport-tv.png",
    "s": [
      "LzU6NzByZmMoKSslMS0zUCpvIzIvPCA/Kz4sNyhxP0VoLCsqJTtmKW0vK2VzbW8cJHAvdW58cHk9YStidj57CCIjfX91Lnl4OihxeChsIwk="
    ]
  },
  {
    "id": "sports-aliraqiasport",
    "name": "Al Iraqia Sport",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/al-iraqia-sport-71c10ac19a2337539343.png",
    "s": [
      "LzU6NzByZmM2ISd7KTYgVGkkPS43LWQgPi5nNSoyeVkrMmEuMSk4JT5hOiYqLSJCanBgKnA9cQ=="
    ]
  },
  {
    "id": "sports-antenaplayevents",
    "name": "AntenaPlay Events",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/antenaplay-events-ba6a10c72b88250698f0.png",
    "s": [
      "LzU6NzByZmMzJT8zcmg1VSlzYCYtPCwiPjwlNzxxJF5oLScxJnoWPy8jOyJ1aHldLjcrdRw7OSMtOHlhGmxjAXcqYCpwPXE="
    ]
  },
  {
    "id": "sports-as3sporttv",
    "name": "AS3 Sport TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/as3-sport-tv-9b8dc8f78a.png",
    "s": [
      "LzU6NzByZmMsODszJDIiR2kgPXQwOCY+K2ImOCk2OFR9cn1+d2chNT0+IDJqLzpQPm8jdDZw"
    ]
  },
  {
    "id": "sports-aymsports",
    "name": "AYM Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/m-sports.png",
    "s": [
      "LzU6NzByZmM+NSR7JCx4XjM1KzUiPiA/NiMneCYwOx4mOCNoIjtmLSwTeGZ9byYfKnI7fw=="
    ]
  },
  {
    "id": "sports-bahrainsports1",
    "name": "Bahrain Sports 1",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bahrain-sports-1.png",
    "s": [
      "LzU6NzByZmNqL340c2dlAHFzd3NwZjo4LSkoOykwNVppLyszbCQgOjpjJzE3L2xCNy48MzAnJykALSU6ai86UD4tJzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "sports-bahrainsports2",
    "name": "Bahrain Sports 2",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bahrain-sports-2.png",
    "s": [
      "LzU6NzByZmNqL340c2dlAHFzd3NwZjo4LSkoOykwNVppLyszbCQgOjpjJzE3L2xTJik8JiomOjwwPj0lMSg5biYtImgzJCg1MyU6ImsyZUR/"
    ]
  },
  {
    "id": "sports-beinsportsxtra",
    "name": "beIN SPORTS XTRA",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bein-sports-xtra.png",
    "s": [
      "LzU6NzByZmM9KSA4aDolQWo5OyosZighPisgeDEpeUErIDcrKjs9YjJ/PG4=",
      "LzU6NzByZmM9KSA4aDolQWo5OyosZighPisgeDEpeUErIDcrKjs9Hm58cWY1cTsCMnk=",
      "LzU6NzByZmM+IS5mdGxlBWojKy4tOzkjLTg6Oik8e1MiKCA/NzooYTMjKjcpMTlGaiotPnU6Zy0yLS4/aysgHjctLz4vITo4cSF6I30="
    ]
  },
  {
    "id": "sports-beinsportsxtraenespaol",
    "name": "beIN SPORTS XTRA en Español",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bein-sports-xtra-en-espanol.png",
    "s": [
      "LzU6NzByZmM7L3hgcWs3CC0gNCApZiogMDktMDcwOEVpLyszbCosBRETGiYqLSJCGBk6NSIXDD8vLSc5KXE7AjJ5"
    ]
  },
  {
    "id": "sports-bicolorpremium",
    "name": "Bicolor+ Premium",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bicolor-plus-premium-30a78f4ccebdd9486c84.png",
    "s": [
      "LzU6NzByZmMzJT8zaDogVnZxYDM1e398cS4gIiAzeFIoLGA3JmcrJSspJXknNjVeKy48NzEtJCUqIRY3Jy15Uy41KytsKiAvMCAmJDUtM1wuNCMYdHp5PHAvISMrNCUfKnI7fw=="
    ]
  },
  {
    "id": "sports-big12studios",
    "name": "Big 12 Studios",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/big-12-studios.png",
    "s": [
      "LzU6NzByZmM7fXEmL2clCCAjJzEnOWcvMyM8MiMtOV8zbyAiN2cdJDoTCz8iAGcDaSx9Mns="
    ]
  },
  {
    "id": "sports-chrono",
    "name": "Chrono",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/chrono-d079ab53dc3aff98e736.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwMgJwdCslIClkdTwoeXtxaGNUaiAqcydleS87KX9gdmsyVH4iYSoiJiAqOj89eChsIwk="
    ]
  },
  {
    "id": "sports-cricketgold",
    "name": "Cricket Gold",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/cricket-gold.png",
    "s": [
      "LzU6NzByZmMrOjozK2l4UD4vLyg3PGcvMCFmG3cIZGQVdXcjLi0CLgUiJDIXJRgeLi8qIjtmJH8qdA==",
      "LzU6NzByZmM7fSc8cSplCC0geiQteGcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQefiV+cXF9fX05fi8wdmY0BCRxKHN7Kn54bC9/YnRuMgNyJ3h1JSt7eXAKBQVoEiNJDhFjBDEhKic6OA45KTt5BXZ5YCpwPXE=",
      "LzU6NzByZmM7f3FkN2wkViU5Ki47OWcvMyM8MiMtOV8zbyAiN2c6LzcpLSMpOiQeNCImIic9JSkSLToiIC15BXZ5YCpwPXE="
    ]
  },
  {
    "id": "sports-ddsports",
    "name": "DD Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-sports-fb997548.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EDBxs5Iy04Oh4BcD9fIyQ2aS57PHQ=",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqPWcGJiUoInZ8en9qeC8yIWcyAH94LHZyeH99aC8tMiFwP18jJDZpLns8dA==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB0biMmMDwsPnEheiN9"
    ]
  },
  {
    "id": "sports-draftkingsnetwork",
    "name": "DraftKings Network",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/draftkings-network.png",
    "s": [
      "LzU6NzByZmMxLWc6LDEzUDVvND4zLWcvMCFmM3U9MgEic31qInF8dHJ4LGJ2cm4AcXVjcyV6Lyk5dHFhcz5uHiElfXFyfCsocnV5NCNyYgR0cWMmcX9+YWl5KDN2PmcGdXEtf24yMDw6YyU/Mzp4XHQ0dg=="
    ]
  },
  {
    "id": "sports-eliminatoriasconcacaf",
    "name": "Eliminatorias CONCACAF",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/eliminatorias-concacaf-b06d94cb961301cb08dc.png",
    "s": [
      "LzU6NzByZmM7fnAjMGk6UjEwdjJycGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqbzBSc3N2cnF/Knw9eHBudGZmAXR1fnN1eisvZil6b3VwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "sports-fastfunbox",
    "name": "Fast&FunBox",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fast-and-funbox-1109f0c4b7.png",
    "s": [
      "LzU6NzByZmM7LTo+dnE3XzMoJWkwI2YgNjoseTE6JUUYJy80NxcoIjsTLyMrPTlJGCwrIyo9JBM+OCJ5NTM3SCsoPTNtJXo5Zw=="
    ]
  },
  {
    "id": "sports-fifa",
    "name": "FIFA+",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fifa.png",
    "s": [
      "LzU6NzByZmM7fj5vNGtgWCwmPCQ0MGcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnsqOWNSJSp9NCI+ejtqYz9naiwvQiMgOiYcOxY8AC0WMCw5N25wbj0mLjs8IjgkLDchOjhVGDQ9aC8pPSksOGY7JDY4Hi8tPWgzJCg1MyU6ImsyZUR/",
      "LzU6NzByZmNrf3BhfWhvU2k2OzUvZiojMmMkNzYrM0NoJ31xJ3p8KWgpfGQjbjRQfyV5InZ+LC5neXA1c2xgBHFyfHZ3Lnx4bmMcOwMtMmkVLSwrER8FGw0gEWYfFQRaARAsDxUyG34JNSsBAyoOAS8MGzBsOCUtJiAgJTFxOwIyeQ=="
    ]
  },
  {
    "id": "sports-fightbox",
    "name": "FightBox",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fightbox-45d2349fcb.png",
    "s": [
      "LzU6NzByZmMxIzo/IjE3XXZvLyk3LSctLyAoL2stOR4vLT1oJSEuJCsuJi5oNzIeLi8qIjtmJH8qdA=="
    ]
  },
  {
    "id": "sports-fite24",
    "name": "FITE 24",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fite-24-7.png",
    "s": [
      "LzU6NzByZmM7fy1ucDxhQCw4OSA2ImcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQefiV+cXF9fX05fi8wdmY0BCRxKHN7Kn54bC9/YnRuMgNyJ3h1JSt7eXAKICIgCwAcCTQrNDc6KGNtenp4KGwjCQ=="
    ]
  },
  {
    "id": "sports-flohockey",
    "name": "FloHockey",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/flohockey-24.png",
    "s": [
      "LzU6NzByZmM+IS5md21hCWogIyBzent7Zy97eyMzOUI3LjwzMGU+Iy0gLSEsOzMcfnh/cW04JS0mIzwiNnE4XjBvLyoiLyBiKzpmJik+L10uMjppLns8dA=="
    ]
  },
  {
    "id": "sports-floracing",
    "name": "FloRacing",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/floracing-24-7.png",
    "s": [
      "LzU6NzByZmM+IS5md21hCWogIyBzent7Zy94eyMzOUI3LjwzMGU+Iy0gLSEsOzMccHR3dW04JS0mIzwiNnE4XjBvLyoiLyBiKzpmJik+L10uMjppLns8dA=="
    ]
  },
  {
    "id": "sports-foxsports",
    "name": "FOX Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fox-sports.png",
    "s": [
      "LzU6NzByZmM7fSMsMGZjXiR5KCA3e2cvMyM8MiMtOV8zbyAiN2cPAwcTGiYqLSJCaSx9Mns="
    ]
  },
  {
    "id": "sports-fueltv",
    "name": "Fuel TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fuel-tv.png",
    "s": [
      "LzU6NzByZmM+IS5mdG9hBWonOyIvPD9hOTksOjEpN0RqMi8qMD0nKz45ZDF1Zj1AaSAjJiQhZzgpYzk6JCY6WDQ1YSYuL3l9b3t9eyMqM10zN2MhNi0lOCktPHs2PjtCMi8pJjZnOSA+NSU/Nit4XHQ0dg==",
      "LzU6NzByZmM+IS5mdG9hBWonOyIvPD9hOTksOjEpM1wiICspbjs5Iy04OiI3NjRQK2wgcCg6OWI+ISgxLHEiR2g1PWomPWQ7bmEnZGovOlA+LSc0N2coITh8eGZya3tXMiQiMzVlLzk6ID0gIDIzUCIvYzQzJzs4LDg7Pyc+Oh43LS8+LyE6OHEheiN9"
    ]
  },
  {
    "id": "sports-game",
    "name": "Game+",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/game-plus-b44a1de57a.png",
    "s": [
      "LzU6NzByZmM+YSoyK3E9XSg2KjM1ZiojMmMlPzM6ZB4hLzo0Ohd+fm88ZiYpPi9dLjI6aS57PHQ="
    ]
  },
  {
    "id": "sports-goaltv",
    "name": "Goal TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/goal-tv-237cfbed.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmJSo5N0IzMSImOic8OHAbICUgEmVkfx5/aC4pOjg6Pmc7dipu"
    ]
  },
  {
    "id": "sports-hbcugosports",
    "name": "HBCU-GO Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hbcu-go-sports-b82eda729052841c72dd.png",
    "s": [
      "LzU6NzByZmM+YSoyK3E9XSg2KjM1ZiojMmMlPzM6ZR4vIy0yJCcWe218OXk1MzdIKyg9M20lejln"
    ]
  },
  {
    "id": "sports-hooptv",
    "name": "HOOP TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hoop-tv.png",
    "s": [
      "LzU6NzByZmM+IS5mdWpuBGogIyBzeHx0ai9wezYvOUMzMjo1KiooIHIpJDMkcmMEdnlgNy8pMCMqODp4KzAhHyYsLyAqZj06cDg6eyAqe0Z2bCB1bDglLSYgICUxcDdcIHF+cnt9ZD8vIzsiNiskWCUgIjM1Lig/K2EhOSovIkdqMj4oMTw6OC0lKzcpOjtUJm4+KyIxJSUsOGc7dipu"
    ]
  },
  {
    "id": "sports-intertv",
    "name": "Inter TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/inter-tv-italy-014d12b302.png",
    "s": [
      "LzU6NzByZmM7fyJuMiUiBXYgKCs1MGcvMyM8MiMtOV8zbyAiN2cAAgsJGwITcBpYMSRgKnA9cQ=="
    ]
  },
  {
    "id": "sports-introuble",
    "name": "InTrouble",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/introuble-1080p.png",
    "s": [
      "LzU6NzByZmM+IS5mdWdgAGogIyBzeHF6bi9/ezYrP0M1bDs0bnB7fmZiOTokJjlEMzJgKSw/Zy0yLS4/aysgHjctLz4vITo4cSF6I30="
    ]
  },
  {
    "id": "sports-kabaddi24x7",
    "name": "Kabaddi 24x7",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kabaddi-24x7.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4MAAwGBwwAfmsUfnkWHht4EwABFQoPAAJwJScyICd4XHQ0dg=="
    ]
  },
  {
    "id": "sports-ktvsportplus",
    "name": "KTV Sport Plus",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ktv-sport-plus.png",
    "s": [
      "LzU6NzByZmM0Oz0lNTMiUGkiKiltJSgiOCMkOSkweFIoLGE0MyRmPzIlJWw2LzofNDU8IiIlZz8yJSV5JjcjXywtJzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "sports-lequipe",
    "name": "L'Equipe",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/l-equipe-78e64caaa9.png",
    "s": [
      "LzU6NzByZmM7PXphMDEvVDMqPiQ5ZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkCcHN8JHV4KHRueSpnfGYyCCRxKyFwfip5PXt6MiRpblBxcyx3eix4YzwvZDt1azwJfit5LHYvPTxwAAwnMDYmVBgHHGkuezx0"
    ]
  },
  {
    "id": "sports-msports",
    "name": "M Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/m-sports.png",
    "s": [
      "LzU6NzByZmM8KCd4Nz40RSZvPTMxLSghcAFkBTUwJEU0bicpJy0xYjJ/PG4="
    ]
  },
  {
    "id": "sports-madeinbotv",
    "name": "MadeinBO TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/madeinbo-tv-57567d8c55.png",
    "s": [
      "LzU6NzByZmMsPj8udHElVCsnOjFtPiAoOiNmMig8PlApLysrbCQgOjpjOTokJjpYNDVgKnA9cQ=="
    ]
  },
  {
    "id": "sports-mmatv",
    "name": "MMA TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mma-tv-fc395bd6cb4f05a4d3f3.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmJjExJBw0MSE1Nzs9PjYuJTNqKz9FKyRjCg4JFh8vIzsiNiskWCUtK2g1eWYhPj89MzdwYAB2JXl+IXl4Lmh7LGQjamEAfnJ6ISdweS8+fX1ndmtjAnB2fCYgf2YqaS55Ynw6Yhx/eXsibnx8eW5hcWMkPHsJIiQodyF7eihsLXt5NTM3SCsoPTNtJXo5Zw=="
    ]
  },
  {
    "id": "sports-mnbsport",
    "name": "MNB Sport",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mnb-sport-037e6fd069.png",
    "s": [
      "LzU6NzByZmMzJT8zazI4U2ksIGgrJDpjMiIrCTYvOUMzbz0zMS0oIXEheiN9"
    ]
  },
  {
    "id": "sports-morethansportstv",
    "name": "More Than Sports TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/more-than-sports-tv.png",
    "s": [
      "LzU6NzByZmMyODpnazYmRTFsPisiMSY5Ky8sODE6JB8jJGEqNztmISs/ZCEgPXlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "sports-msgsportszone",
    "name": "MSG SportsZone",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/msg-sportszone.png",
    "s": [
      "LzU6NzByZmM7fihldDQsXjN1KH83e2cvMyM8MiMtOV8zbyAiN2c/fXAtJDUaMiVWNDEhNTc7MyMxKRZnaiw3XDQ0ICArLSgoOiItCTAseV0mNSs0N2ckLTYiZj4pLHlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "sports-mtrspt1",
    "name": "MTRSPT1",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mtrspt1.png",
    "s": [
      "LzU6NzByZmM+IS5md2dhAmoqPCY1LSQpOyUoeygrJEI3NX9qMDgmPis/PSQsPTddaiAkKDArZy0yLS4/aysgHjctLz4vITo4cC0kMXVtbgZ0bCU1Ij4sITooIDdoMiJDNDE6dm47OSMtODoiNzY0UCtuPisiMSUlLDhnO3Yqbg=="
    ]
  },
  {
    "id": "sports-mvmtculture",
    "name": "MVMT Culture",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mvmt-culture-59547b7a05983fc3c515.png",
    "s": [
      "LzU6NzByZmM7fXwxciVjX3QkPjF0PGcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQefiV+cXF9fX05fi8wdmY0BCRxKHN7Kn54bC9/YnRuMgNyJ3h1JSt7eXAYITMCLTdBNy0nKSQGLDgoIzs9aAwmXjU1PRMxISstM2N7ZXNxOwIyeQ=="
    ]
  },
  {
    "id": "sports-nbaantenaplay",
    "name": "NBA AntenaPlay",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nba-antenaplay-3833b6e9a963454d77b3.png",
    "s": [
      "LzU6NzByZmMsODszJDJnHyYvOiItKTkgPjVnJCpwJkMoLCFoLSooYTIpKj9qLzpQPi0nNDdmJH8qdA=="
    ]
  },
  {
    "id": "sports-nbcsports",
    "name": "NBC Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nbc-sports-us.png",
    "s": [
      "LzU6NzByZmMnOSQ5aCcjXCgkIDNuPiphbn57ezY1IAZ3bygmMDxnIj0vPDgscTVeKm4iLjUtZiE+Pz0zN3E7AjJ5"
    ]
  },
  {
    "id": "sports-nbcsportsnow",
    "name": "NBC Sports Now",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nbc-sports-now-48667e2ba4.png",
    "s": [
      "LzU6NzByZmM7fSRnPTRlBCogdjYlJGcvMyM8MiMtOV8zbyAiN2ckLSw4LCRrMmVEfw=="
    ]
  },
  {
    "id": "sports-nhlnetwork",
    "name": "NHL Network",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nhl-network.png",
    "s": [
      "LzU6NzByZmMxJCV7IzYkVDM3YCYuKS4lcTg/eTUzN0grKD0zbSV6OWc="
    ]
  },
  {
    "id": "sports-omansportstv",
    "name": "Oman Sports TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/oman-sports-tv.png",
    "s": [
      "LzU6NzByZmMvLTsiKzoiUGkiKiltJS4hMy8tOGs8OVxoLiM0Myc7OHA/JD8pZTlcNDEhNTdmOjgtKSg7ayw7WCtuLS82JiIgNj89eChsIwk="
    ]
  },
  {
    "id": "sports-pfl",
    "name": "PFL",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pfl.png",
    "s": [
      "LzU6NzByZmM7fj5vJ2clUCp2JHQ5PmcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKntwOGMEJik8KXopIy03Yz9nai8wXRgxKCsuJSgTbmM6NygsI18gKSsmJy0nKAA5OnkpPiJUNDVhKiIhJ2M3IDp5NTM3SCsoPTNtJXo5Zw=="
    ]
  },
  {
    "id": "sports-pgatour",
    "name": "PGA Tour",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pga-tour.png",
    "s": [
      "LzU6NzByZmM7fXg9dDI4QyAnPigwMmcvMyM8MiMtOV8zbyAiN2c5ID41JT82K3hcdDR2"
    ]
  },
  {
    "id": "sports-pickleballnow",
    "name": "Pickleball Now",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pickleball-now-720p-geo-blocked-0b59f9270029b91e10eb.png",
    "s": [
      "LzU6NzByZmM7JToiNzB7RS4sKzQkOiY5L2I/MSY7OB8pJDpoNS8lJSkpZCUucm4FdHR6fmw4JS0mICAlMXE7AjJ5"
    ]
  },
  {
    "id": "sports-ptvsports",
    "name": "PTV Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ptv-sports.png",
    "s": [
      "LzU6NzByZmMzJT8zazIlXyI1OSgxIzpiMSk9eTUrIBw0MSE1NztmIT4/PTM3cTsCMnk="
    ]
  },
  {
    "id": "sports-racerinternational",
    "name": "RACER International",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/racer-international-523647751c.png",
    "s": [
      "LzU6NzByZmM+IS5mdWxhCWosLzE3PmQtMit5ZnZoblJ1bDwmKD09KTFhPCVobmYFf28+KyIxJjkrP2c4Kih4UCogKS5tPD9jLyAoLyk2JUVoICMgc3h6e2dhJDczKyBXJjI6ai4nPSMtPzk5NyslXyI1OSgxI2Q+Pic8IiAxI0JoMSImOiQgPytiJGUwZw==",
      "LzU6NzByZmM+IS5mdWxhCWosLzE3PmQtMit5ZnZoblJ0bD03LDo9Pys+IDQkM3tUKiQvanJ7e3lxPCU3PDAjRTRvICg0ZighPisgeDEpeUErIDcrKjs9Yz4hLmZ1bGEJaiwvMTc+Ly0sOGQ7Kis5QzQxITU3OycpKzsmJC42OEVqMj4oMTw6OC0lKzcpOjtUJm4+KyIxJSUsOGc7dipu"
    ]
  },
  {
    "id": "sports-racinghagerty",
    "name": "RACING | Hagerty",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hagerty-28b469a78a61a85fda22.png",
    "s": [
      "LzU6NzByZmM7PT5gMG8jQSZ5InVyZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkCcHN8JHV4KHRueSpnfGYyCCRxKyFwfip5PXt6MiRpblBxcyx3eix4YzwvZGYgKzoJcC8rdTcifntwBCgxIC0iSGksfTJ7"
    ]
  },
  {
    "id": "sports-rallytv",
    "name": "Rally TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rally-tv.png",
    "s": [
      "LzU6NzByZmMtLSU6PHIiR2otJzEmZignPiEoPz86Mh8pJDpoKyQ6YzMlPzNqbWcAcHZ+c2waKCAzNR0AaA8kWGgsLzQ3LTtiMn88bg=="
    ]
  },
  {
    "id": "sports-redbulltvuk",
    "name": "Red Bull TV UK",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/red-bull-tv.png",
    "s": [
      "LzU6NzByZmNuLXpjc2k1U3N3d3Z3K3x4ZnUvNCZnYFclInomIHB+KXEhLDIsPiJQLi0hNW09OmEoKToiaG14UCogNCgtKT4/cS8mO2opZx4qID0zJjpmLj56ezAgaGICIyd+ISZxen9peiw0JGw3A3J2KnB6enF0a316YCZoMB4LCAACAhpkdWx+ZAEKDRRkDAQAAQIbHWEIBAgaAAsAYQsUHWh6e3tjKCQoOiArIEErND1oKyQ6YzItOiIgLXlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "sports-rightnowtv",
    "name": "RightNow TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/right-now-tv-cf8660a9fb.png",
    "s": [
      "LzU6NzByZmM+YSoyK3E9XSg2KjM1ZiojMmMlPzM6ZB41KCkvNyYmOys6FmF3byYeNy0vPi8hOjhxIXojfQ=="
    ]
  },
  {
    "id": "sports-rssports2",
    "name": "RS Sports 2",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rs-sports-2.png",
    "s": [
      "LzU6NzByZmMpJS0zKm9hHysuKS4gKSEjLDhnNSoyeFM1bjw0MDgmPis/eWRqLSVCNy48MzB4e2MvICgvKTYlRWksfTJ7"
    ]
  },
  {
    "id": "sports-rugbypasstv",
    "name": "RugbyPass TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rugby-pass-tv-int.png",
    "s": [
      "LzU6NzByZmNmeyswcj1vA2k2OzUvZiojMmMkNzYrM0NoJ31xJ3p8KWgpfGQjbjRQfyV5InZ+LC5neXA1c2xgBHFyfHZ3Lnx4bmMcZAMrNQIRNBQ+ciYQIGYfLQEhNjNnBSktdA0dHyBmBR0QCHAmXSY4Ii4wPGchbDlxaSQ7JR8wNDwrHCshLTEiLDp4bm4GdWcvIzBmPjktIBY4JDIzDBU0KSU6GCg/LBgfcCQ7JR8kLj43InV5aj4oOng1LD9VemR5BRMbAAh6ew1wJDslHzMgPCAmPCY8K3FsYQcLF2MABBoIExxsextqKDI2cTdBNx4qKC4pICJiaX4UBA8GbgMOAwYKBmx7G2ooMjZxN0E3HiAmLi10aWgOCAYVABhwCgRrcAduKCgsYio5KywzXzN8a3ABHAoTDBgbHwsYcwYD"
    ]
  },
  {
    "id": "sports-solocalcioitalia",
    "name": "Solo Calcio Italia",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/solo-calcio-italia.png",
    "s": [
      "LzU6NzByZmM2OCg6LD44QjcuPDNuOyYgMC8oOiY2ORw0ICM0NiYuYj4hKDEscSJHaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "sports-sonysportsten1",
    "name": "Sony Sports Ten 1",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-sports-ten-1.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhc9KTETeAkvaiFafiw8dTs4fjgufz94KGwjCQ=="
    ]
  },
  {
    "id": "sports-sonysportsten2",
    "name": "Sony Sports Ten 2",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-sports-ten-2.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhc9KTETewk3aTRHdjggfzMjfTsydTh4KGwjCQ=="
    ]
  },
  {
    "id": "sports-sonysportsten5",
    "name": "Sony Sports Ten 5",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-sports-ten-5.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhc9KTETfAkrbCJccDk+dS8+cCo7dDN4KGwjCQ=="
    ]
  },
  {
    "id": "sports-speedsports1",
    "name": "Speed Sports 1",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/speed-sports-1.png",
    "s": [
      "LzU6NzByZmMzJSczJC17BH54YCExLTg5OiIqL2ssIkMiICNoJyE6OHA/PT83LXkEfnhhLy87ZiE+Pz0zN3AmXSY4Ii4wPGchbDlx"
    ]
  },
  {
    "id": "sports-sport5",
    "name": "Sport5",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sport5-israel.png",
    "s": [
      "LzU6NzByZmMtKyw6LCkzHyYqLyoiITMpO2InMzFwPl00biIuNS1mfm94emZ8anldLjcrdGw4JS0mICAlMXE7AjJ5"
    ]
  },
  {
    "id": "sports-sportivnyy",
    "name": "Sportivnyy",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sportivnyy.png",
    "s": [
      "LzU6NzByZmMzJT8zaGx4XjMiICI3Zjs5cD85OTcrP0cpOGEuLSwsNHEheiN9"
    ]
  },
  {
    "id": "sports-sportoutdoortv",
    "name": "SportOutdoor tv",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sportoutdoor-tv-4702f178a0894458ed7e.png",
    "s": [
      "LzU6NzByZmM4OCZkdW9mHDQxITU3Jzw4OyMmJDEpewBqKDppMCkkPyoiLngyKiRdaTU4aDMkKDUzJToiazJlRH8="
    ]
  },
  {
    "id": "sports-sportsfirsttv",
    "name": "Sports First TV",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sports-first-tv.png",
    "s": [
      "LzU6NzByZmM7eC0yIjs7W3YiOCkuZiogMDktMDcwOEVpLyszbDsqJDooPDogLXlCJCkrIzYkLAE+Pz0zN3BiAX5vI3Q2cA=="
    ]
  },
  {
    "id": "sports-sportsgrid",
    "name": "Sports Grid",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sports-grid.png",
    "s": [
      "LzU6NzByZmMrOjozK2l4UD4vLyg3PGcvMCFmBTUwJEU0BjwuJ2cgIjspMXgobCMJ"
    ]
  },
  {
    "id": "sports-starsports1hindi",
    "name": "Star Sports 1 Hindi",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/star-sports-1-hindi.png",
    "s": [
      "LzU6NzByZmMsOCgkNi85QzMyJi4tLCAlNmI5NyI6JR8jJDhoKiYtKSdiJGUwZw=="
    ]
  },
  {
    "id": "sports-swervesports",
    "name": "Swerve Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/swerve-sports-5bcc3e9a7f.png",
    "s": [
      "LzU6NzByZmMzJSczJC17A3JyYCExLTg5OiIqL2ssIkMiICNoJyE6OHA/PT83LXkDcnJhLy87ZiE+Pz0zN3AmXSY4Ii4wPGchbDlx"
    ]
  },
  {
    "id": "sports-tsports7",
    "name": "T Sports 7",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/t-sports-7-8c482deb99.png",
    "s": [
      "LzU6NzByZmMzJT8zaColAGk1JiYqJSYhMGIqOShwOlgxJGMmMGcqJCs/OTk3K3sAaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "sports-tencricket",
    "name": "Ten Cricket",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ten-cricket.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoNSspHCs7JTwnLCIaNzIfKnI7fw=="
    ]
  },
  {
    "id": "sports-tennischannel",
    "name": "Tennis Channel",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tennis-channel-33d8a8afe2.png",
    "s": [
      "LzU6NzByZmM+IS5mdGtiBWo1KyktITovNy0nOCAzIllqNSspLSE6LzctJzggMzhdajIvKjA9JysxIGQudjsnAGkgIyYkIWc4KWM5OiQmOlg0NWEmLi95fWt4fXsxOjhfLjItLyImJykzOCF7MTo4Xy4yLS8iJicpMyIlezY+O0IyLykpL2c5ID41JT82K3hcdDR2"
    ]
  },
  {
    "id": "sports-tennischannel2",
    "name": "Tennis Channel 2",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tennis-channel-2.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2ETJiYnJSx+Zj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "sports-trsport",
    "name": "TR Sport",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tr-sport.png",
    "s": [
      "LzU6NzByZmMzJT8zMS14RSItKzUsJSgrMS1nPzFwO1gmbiIuNS1mPDMtMDosLCIfKnI7fw=="
    ]
  },
  {
    "id": "sports-tvrsport",
    "name": "TVR Sport",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tvr-sport-79abab6e24.png",
    "s": [
      "LzU6NzByZmMrOjt7Ni85QzNvIiBtJScvOyJnNSoyeUUxMz03LDo9YywhIDp/KyBDNDEhNTdmOiE2IGYmKT4vXS4yOmkuezx0"
    ]
  },
  {
    "id": "sports-tvssports",
    "name": "TVS Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tvs-sports-1a961bba94.png",
    "s": [
      "LzU6NzByZmMtPCd4JzAsSzM3YCQsJWYrKj8oeSIqJVBqNTg0MDgmPis/Zj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "sports-tycsports",
    "name": "TYC Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tyc-sports.png",
    "s": [
      "LzU6NzByZmM+IS5kc21gCWogIyBxfnt6Zy94Ymg5JFQiLScxJjs5Iy04OnsgMjNQanB+dXV/ZzwzLTA5MCslHykuOWkiJSgrNmI9IGorJRwyMmMicWUnfnA8JTc8Mz9CM24vKiR6f35pdGQlNTAkRTQyOjInISZhKzUqJTUwJEU0bCg1Ji0lJSkpOiYqLSJCIiwrJmw4JS0mICAlMXE7AjJ5"
    ]
  },
  {
    "id": "sports-ufc",
    "name": "UFC",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ufc-tv.png",
    "s": [
      "LzU6NzByZmMzJSczJC17CX5yYCExLTg5OiIqL2ssIkMiICNoJyE6OHA8JTM9cG4IdG4mKzBnJC0sOCwkai86UD4tJzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "sports-unbeaten",
    "name": "Unbeaten",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/unbeaten.png",
    "s": [
      "LzU6NzByZmM7fT1jJDksBzYkKnQ7I2cvMyM8MiMtOV8zbyAiN2ccIj0pKCIgMXhcdDR2"
    ]
  },
  {
    "id": "sports-vijusport",
    "name": "viju+ Sport",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/viju-plus-sport-14b136d70c.png",
    "s": [
      "LzU6NzByZmMsODszJDJuHyQoICIxKSQtcTkzeXRtZAhoNTwmICM6YSl9KGdqMjlfKG8jdDZw"
    ]
  },
  {
    "id": "sports-womenssportsnetwork",
    "name": "Women's Sports Network",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/women-s-sports-network-d2bc35e249.png",
    "s": [
      "LzU6NzByZmM7f3A3JjwgSXF0JjZ6J2cvMyM8MiMtOV8zbyAiN2ceIzIpJyUaDCZeNTU9GA0tPTswPiJ4KGwjCQ=="
    ]
  },
  {
    "id": "sports-worldpokertour",
    "name": "World Poker Tour",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/world-poker-tour-76e16779ab.png",
    "s": [
      "LzU6NzByZmM+IS5mdW1nCWo2PjMmJj0pLTw7PzY6JRwmLCl3c3p4dDx9ZCU1MCRFNDU8LiEpJWE6ISw3aG5vAXdvPisiMSY5Kz9nOCooeFAqICkubTw/Yy8gKC8pNiVFaCAjIHN4e31nYT4mMTo4RSIzPjUqOyw/OS06ImgoOUMrJT4oKC07ODA5O3s2LzlDMzI6NSoqKCA6ISw3ai86UD4tJzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "sports-wwesuperstarcentral",
    "name": "WWE Superstar Central",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wwe-superstar-central-2c9ca1325e.png",
    "s": [
      "LzU6NzByZmM7PD9gJjo/XTEpNzU0ZiogMDktMDcwOEVpLyszbDglLSYgICUxcTsCMnk="
    ]
  },
  {
    "id": "sports-xtremsports",
    "name": "Xtrem Sports",
    "category": "sports",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/xtrem-sports-1d0aff4f7e.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwMwEleX8mditkej4ufHtxZzVVaiAvJnplL3RtKCxiJD1jUyF4YSoiJiAqOj89eChsIwk="
    ]
  },
  {
    "id": "movies-alltimemovies",
    "name": "All Time Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/all-time-movies.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHl9eXBrCQFpLH0yew==",
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4GDQITCgUMARAaABMWcAVwCggaBgwaAAsWAmY/KzszSWksfTJ7"
    ]
  },
  {
    "id": "movies-asianetcinema",
    "name": "Asianet Cinema",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/asianet-cinema-c13fe4ba5aedabe1fb3b.png",
    "s": [
      "LzU6NzByZmM7fi0zcjw8Ay5zJzAoK2cvMyM8MiMtOV8zbyAiN2coPzYtJzMxcDtQNDUrNW0lejln",
      "LzU6NzByZmMvYT0kdHEmXSYvKzMgKTo4cSUneSQsP1ApJDpoLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "movies-asianetmovies",
    "name": "Asianet Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/asianet-movies.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10JjAhKCI6OCQ5MzYzQmkyIy4vZyokKiIiOiwsIm4lcHd1e3h5fHEheiN9"
    ]
  },
  {
    "id": "movies-b4ubhojpuri",
    "name": "B4U Bhojpuri",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/b4u-bhojpuri.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH1+YmoyN0IzJDxpLns8dA==",
      "LzU6NzByZmMyOSQidWp4RSYvKSg3PmclMWNxYQs6F30/cwxzFgoBAxUcHAQMcD9fIyQ2aS57PHQ=",
      "LzU6NzByZmMvYT0kdHEmXSYvKzMgKTo4cSUneQdrA24FKSEtMz07JXAhKCUxOiQfKnI7fw=="
    ]
  },
  {
    "id": "movies-b4umovies",
    "name": "B4U Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/b4u-movies.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoI3oyHCUmOjYpOngobCMJ",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQV2eGEqIjs9KS1iJGUwZw==",
      "LzU6NzByZmMyOSQidWl4RSYvKSg3PmclMWM4DzwdblcfFwxzFgUGGhYJGnksMTJUP28jdDZw"
    ]
  },
  {
    "id": "movies-baiscopetv",
    "name": "Baiscope TV",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/baiscope-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zazo9UCozLyg3PGcvMCFmNCQ2JVIoMStoISkgPzwjOTNqNjhVIjlgKnA9cQ=="
    ]
  },
  {
    "id": "movies-bhojpuricinema",
    "name": "Bhojpuri Cinema",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bhojpuri-cinema.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHp9YGoyN0IzJDxpLns8dA==",
      "LzU6NzByZmMzJT8zaD0+Xi0xOzUqZignPiEoPz86Mh8pJDpoLyE/KT4uO3k1KjQcLi4sLywiOTkuLjxgPDV5XS43Kxh0enk8cC8hIys0JR8qcjt/",
      "LzU6NzByZmMzJT8zaD0+Xi0xOzUqZignPiEoPz86Mh8pJDpoLyE/KT4uO3k1MzdIKyg9M20lejln"
    ]
  },
  {
    "id": "movies-bollywoodclassic",
    "name": "Bollywood Classic",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bollywood-classic-hd.png",
    "s": [
      "LzU6NzByZmM3IDpmdzElHyYvOiItKTkgPjVnJCpwPl00biwoLyQwOzAjLXs2O3lYKSUrP20lejln"
    ]
  },
  {
    "id": "movies-cctvkunnamkulam",
    "name": "CCTV Kunnamkulam",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/cctv-kunnamkulam-62fa6fc277ae8c5e526d.png",
    "s": [
      "LzU6NzByZmNmej8yfC5iWj45P3BuICU/ciAgICBxY1IiLzo0ICwnYjwjJHkpNiBUNDU8IiIlZipteSgzJ2wzCHVwfn51fy15a3ooZnJoMlRxJH93di19YiwoOXk1MzdIKyg9M20lejln"
    ]
  },
  {
    "id": "movies-chhayachitramtelugu",
    "name": "Chhaya Chitram Telugu",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/chhaya-chitram-telugu-7e1e93e465.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4ECQYGGgkKBBYYGxcICxN9EgYbaBAJBAULDQYEDBgff2goICMmMGchbDlx"
    ]
  },
  {
    "id": "movies-chithiram",
    "name": "Chithiram",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/chithiram.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1dX1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "movies-colorscineplex",
    "name": "Colors Cineplex",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-cineplex.png",
    "s": [
      "LzU6NzByZmMtLT54IjYiWTIjOzQmOiojMTgsODFxNV4qbi8qIjIsNTA5OyUgMzAeJiUvNzchPylyPz0kID47QmgzKyEwZyEpPig6eSg+P19oMjo1JikkP3ArK3kcKiZBExdhBCwkJj4sDyA4IC86VD8UBWkuezx0",
      "LzU6NzByZmM7fTs1fWk4RjAidyEiL2cvMyM8MiMtOV8zbyAiN2d7em97e2VqLDtYK3s8LjAgPSkmLyA4IC86VD80JSMmPmc/MiUleSY3I18sLSc0NxcrfWZ+cWZ1b3hcdDR2"
    ]
  },
  {
    "id": "movies-colourblind",
    "name": "Colour Blind",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colour-blind-30734029a4468f68a1de.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwYVRyeShxJSxkem0uKntxZjRSangrJHVle3tpeiwycG1nBnNyYSoiJiAqOj89eChsIwk="
    ]
  },
  {
    "id": "movies-driveinmoviechannel",
    "name": "Drive In Movie Channel",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tvs-drive-in-movie-576p-d0b4166233.png",
    "s": [
      "LzU6NzByZmMsIy83Nit7SDIxPjM1Zj8rPCgneCs6Ih4xcGEqIjs9KS1jf2d0O2EIJXB/JXR/LH45eX5nfGxiVyN5fiQieX19bHh8ZXJoZFAkdmEidnh8emx0ent3bzdSanV2fyVlK35mdWRgcGhhV3F3dn9yLi9jMi0nPyM6JUVpLH0ye3coKCxiKj4kMThUK3x4cnp8by07P2c1KjEiVCk1ESQ2Oz0jMhN4CTU+JFAqfAgGEBxvLTs/ZyM2OiQMdWcvIzBmKiMxOCw4MQA1RDQ1ISocexY8Pj4oO3gGI0E3By80NwEnKDYtbzchLHhfIjU5KDEjFiI+ISxrPComQSEgPTNlKS0/cS05JhosIl41JBEyMSR0aj4oOngkLyZuJTQgIy8tdGo+KDp4JjA4RSIvOhgvIT8pLDg7MyQyawBhICo0bSsmIispJyIaODNfNSRzCgweAAkMaigyNnE1WSYvICIvFyctMil0Ejc2IFQOLwMoNSEsDzctJzggM3BQIzJgKyImLjk+KyxrABERFyYlPWk2Oyw+Ynw="
    ]
  },
  {
    "id": "movies-ekamracinema",
    "name": "Ekamra Cinema",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ekamra-cinema.png",
    "s": [
      "LzU6NzByZmMzJT8zazo9UCozLyg3PGcvMCFmNTwxM1wmbi0+LS0kLXAlJzIgJ3hcdDR2"
    ]
  },
  {
    "id": "movies-ekamramanoranjan",
    "name": "Ekamra Manoranjan",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ekamra-manoranjan.png",
    "s": [
      "LzU6NzByZmMzJT8zazo9UCozLyg3PGcvMCFmOyQxOUMmLyQmLWckLTEjOzcrNTdfaCggIyYwZyFsOXE="
    ]
  },
  {
    "id": "movies-epicbhojpuri",
    "name": "Epic Bhojpuri",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/epic-bhojpuri.png",
    "s": [
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspcgsXCgsLBBAGGQMXFnlYKSUrP20lejln",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHh/YWoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "movies-epicbhojpuridigital",
    "name": "Epic Bhojpuri Digital",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/epic-bhojpuri.png",
    "s": [
      "LzU6NzByZmM8L2RuLSZiUHV3Pj1xPSY/cS0iNyg+P0siJWApJjxmOm5jJDcrNjBUNDVhdHR6ey9pfChudGo1AH54Kn4geCwqbHoqYydoZVUmd3YmdXorfGYoeHkmPHsJLzh6JnF+OTZtOSYlamtjU3BwLH5yZXx9Pn1kYiY5MhwmdXx1bit+Kmx+LDAnOWUGcG59aS57PHQ=",
      "LzU6NzByZmM8L2RuLSZiUHV3Pj1xPSY/cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoZz5IcyB8cTMyezkwP2YmKT4vXS4yOmkuezx0"
    ]
  },
  {
    "id": "movies-etvcinema",
    "name": "ETV Cinema",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/etv-cinema.png",
    "s": [
      "LzU6NzByZmMmOTkmKTYgVCAiPjIwKWc1Kjw5NSExeF8iNWF2c3hxfmxjOjssM2xUMzctLi0tJC1xPyQ/KXAmXSY4Ii4wPGchbDlxaS07OEU0fD0zfnl+f2p0cG5zZ29PIjk+enJwenlndXFgfWcoUCQtc209ICQtPHEvYyM6ZAVwc3ohJnh8eGd9LGV9a2dXfiQsciIqcSk5KCwzdT5lVSN5fXF3fSgpZigqMHFqYQF0J3t1diooLmgu",
      "LzU6NzByZmM7fTNvKjQ+QnIweyh7eGcvMyM8MiMtOV8zbyAiN2csdGZ8ejB9Om8Gd3l6dictK3lmeCo1cjxhV3ZwLCR7KWYpKzp/GHZuYB8qcjt/",
      "LzU6NzByZmM7fXA4Km07Uyw2NyMkJmcvMyM8MiMtOV8zbyAiN2c/fXB1L2Ika2QHf3h3fid8fXxrLio1cGhmV3RwfXFxeCp+Z2MoPzcrF34QdA9pLns8dA=="
    ]
  },
  {
    "id": "movies-goldmines",
    "name": "Goldmines",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/goldmines.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQkIDwwEBREJGnksMTJUP28jdDZw",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzdHdoLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHl6eXBsCQFpLH0yew=="
    ]
  },
  {
    "id": "movies-goldmines2",
    "name": "Goldmines 2",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/goldmines-2.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4ADgIDDgEHCQx+ZgUEEh9lBg4cDgQBB2M2Ii0zPXE7AjJ5",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQkIDwwEBREJGnksMTJUP28jdDZw",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzdHdoLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "movies-goldminesaction",
    "name": "Goldmines Action",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/goldmines-action.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4ADgIDDgEHCQwNCgIMEBgeFAADDhcJBh4WCwAYajY4VSI5YCpwPXE=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHlxYmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "movies-goldminesbollywood",
    "name": "Goldmines Bollywood",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/goldmines-bollywood.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHl7eXBtCQFpLH0yew==",
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmEQoTEnwODwsUAQcFAAYbBhkBcBljDgYHCWwhJyg6NGc7dipu",
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4ADgIDDgEHCQwOBhoJBgF+CAVhFAIFABgeAxsfAhYYHi4vKiI7ZiR/KnQ="
    ]
  },
  {
    "id": "movies-goldminesmovies",
    "name": "Goldmines Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/goldmines-movies.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzd39oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHl4eXBuCQFpLH0yew==",
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmEQoTEnwODwsKDB4ACQxjBgQMGB9/aCggIyYwZyFsOXE="
    ]
  },
  {
    "id": "movies-goldminesmovies2",
    "name": "Goldmines Movies 2",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/goldmines-movies.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzd39oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzd35oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHl4eXBuCQFpLH0yew=="
    ]
  },
  {
    "id": "movies-hindimovieclassic24",
    "name": "Hindi Movie Classic 24",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hindi-movie-classic-24.png",
    "s": [
      "LzU6NzByZmMpIy0ld3E3SCkgITM3ZiojMmMhPys7P1woNyciMGcgIjspMXgobCMJ"
    ]
  },
  {
    "id": "movies-indiatalkies",
    "name": "India Talkies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/india-talkies.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4ODwoOAhwIABQFDAVqDBd8DhUPCBEBDgURYyA4ITouHypyO38="
    ]
  },
  {
    "id": "movies-kcine",
    "name": "K Cine",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/k-cine.png",
    "s": [
      "LzU6NzByZmMofmc7JDE3QiY1YCQsJWYnPCUnM2osO1greyUkKiYsYiwhIDpqLzpQPi0nNDdmJH8qdA=="
    ]
  },
  {
    "id": "movies-kairaliwe",
    "name": "Kairali We",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kairali-we.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmAQALAB4IEwcACgZmJTEoLC5rMmVEfw==",
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspchkCFx5mJTEoLC5rMmVEfw==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBycn5oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "movies-kalaignarmurasu",
    "name": "Kalaignar Murasu",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kalaignar-murasu.png",
    "s": [
      "LzU6NzByZmMsKS47IDEiHz40PjcgLCdiMSk9eXVqZgR1c2EqNjooPypjOTokJjpYNDVgKnA9cQ==",
      "LzU6NzByZmMmOTkmKDoyRSYuPC4xLWctNC0kNywlM1VpLyszbD54YzItOiIgLXlQdyV+d3R7eH49Ki1vfDxiBiF2eCV0fygpbXorZyY8MlAmJHlxICp4YzI5Ozc2KglfLiwRLzc8OT9wfHxmcG1kHio0PCYwPWY8My0wOiwsIh8qcjt/"
    ]
  },
  {
    "id": "movies-mahamovie",
    "name": "Maha Movie",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/maha-movie.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cX5wbCUoPyspO3gobCMJ",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHhxeXFnCQFpLH0yew=="
    ]
  },
  {
    "id": "movies-mahaamax",
    "name": "Mahaa Max",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mahaa-max.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB2dXloLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EKIiAoAT40Zj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "movies-mahuaplay",
    "name": "Mahua Play",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mahua-play.png",
    "s": [
      "LzU6NzByZmM8KCd4KisiXS43K2kgJ2clMWMkNy0qN0ErIDdoKiYtKSdiJGUwZw=="
    ]
  },
  {
    "id": "movies-mango",
    "name": "Mango",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mango.png",
    "s": [
      "LzU6NzByZmMsOCQgc3EgXj81OC8nZiojMmIrJGo8P18iKScpJyFmLzYiLD4sMTJYaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "movies-manoranjanmovies",
    "name": "Manoranjan Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/manoranjan-movies-576p-96091e62b1.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQMGDQcbDREGCBgIEAB4AhJhLi0sLDRxIXojfQ==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHh+eXFoCQFpLH0yew=="
    ]
  },
  {
    "id": "movies-manoranjanprime",
    "name": "Manoranjan Prime",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/manoranjan-prime.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzdnpoLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMyOSQidWl4RSYvKSg3PmclMWM4DzwdblcfFwMGDQcbDREGCBgVDR98Am4nKSctMWIyfzxu"
    ]
  },
  {
    "id": "movies-mhonemovies",
    "name": "MH One Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mh-one-movies.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4KCQEJBgUGGhYJZgUEEh9lBg4cDgQBB2M2Ii0zPXE7AjJ5",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHp6b2oyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "movies-mntvtamil",
    "name": "MNTV (Tamil)",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mntv-tamil.png",
    "s": [
      "LzU6NzByZmMyIj0gazM/RyIjIT9tKyZiNiJmOysrIFkrMmErKj4sYjJ/PG4="
    ]
  },
  {
    "id": "movies-moviepunjab",
    "name": "Movie Punjab",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/movie-punjab-720p.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4KDhgOBhgcAhUNC3kWHht4EwABFQoPAAJwJScyICd4XHQ0dg==",
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspcgMIFQEMHAoCAxcHcD9fIyQ2aS57PHQ="
    ]
  },
  {
    "id": "movies-nammabangalore",
    "name": "Namma Bangalore",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/namma-bangalore.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGoxN1wqIDoxbCEnKDo0Zzt2Km4="
    ]
  },
  {
    "id": "movies-nhbollyflix",
    "name": "NH BollyFlix",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nh-bollyflix.png",
    "s": [
      "LzU6NzByZmM8L2QkcDcjQSQ4I3IsLSEkcS0iNyg+P0siJWApJjxmOm5jJDcrNjBUNDVhdHR6ey9pfChudGo1AH54Kn4geCwqbHoqYydoZVUmd3YmdXorfGYoeHkmPHtDcik7NyAxJHkwKSE+ajo1VHEkfXZyZXEpPXxkYiM7MBx/cnl/bix6f2gvKzd1aDNSdW5+aS57PHQ=",
      "LzU6NzByZmM8L2QkcDcjQSQ4I3IsLSEkcS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoLWNZMjEtPi59Jik3JGYFBwobHhU0ICkXHmYOMCAlLwMzP0kYCABoASclICYKJT89AB9/aSx9Mns=",
      "LzU6NzByZmM8L2QkcDcjQSQ4I3IsLSEkcS0iNyg+P0siJWApJjxmOm5jJDcrNjBUNDVhdHR6ey9pfChudGo1AH54Kn4geCwqbHoqYydoZVUmd3YmdXorfGYoeHkmPHtDcik7NyAxJHkwKSE+ajtiBiNwd3ZzZXF0aX5kYidnZRwmeS9xbnh5LTx9eGV1aG4Efm5+aS57PHQ="
    ]
  },
  {
    "id": "movies-nhtamilgold",
    "name": "NH Tamil Gold",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nh-tamil-gold.png",
    "s": [
      "LzU6NzByZmM7fygkJy9gXXAnfn51I2cvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXA8K3siKWBGIDEsJXclLjs0Yzk6JCY6WDQ1YCpwPXFzPig6eCQ7JW4kJSB6IC5vLTs/Zzc1LwlVKCwvLi11CBwPEw0ZCB4ff2EgKjRtKy0iYi8v"
    ]
  },
  {
    "id": "movies-oscarmoviesbhojpuri",
    "name": "Oscar Movies Bhojpuri",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/oscar-movies-bhojpuri.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQN0cmEqIjs9KS1iJGUwZw==",
      "LzU6NzByZmMyOSQidWp4RSYvKSg3PmclMWNxYQs6F30/cwEUAAkbARAaABMWHR5+DREbFQpnICI7KTF4KGwjCQ==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH99bmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "movies-pitaara",
    "name": "Pitaara",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pitaara-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR4OFwkIHh5jIDghOi4fKnI7fw==",
      "LzU6NzByZmM7fyBjJm44XCwkIH8hIGcvMyM8MiMtOV8zbyAiN2cFJSkpZgYsKzdQNSARExUXGg8LCWYmKT4vXS4yOmkuezx0",
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqamYBJncsc3YufC06eHgyIT5iBXIld3ZxKnx1Oi0oZnxwP18jJDYYdmYkfyp0"
    ]
  },
  {
    "id": "movies-pocketfilms",
    "name": "Pocket Films",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pocket-films.png",
    "s": [
      "LzU6NzByZmMpKyU/MzolQiYoYCYoKSQtNjYsMmsxM0VoMiloNXlmIT4iIDAgLCIecXB/I3RxK31uLn5hIG0wBHBwd3R3Li10by8oZ3FuZQVycnlwcSkqe3AucTchPmQHd2wsJXt5ZHhofit7J2g1AGpyL3B6enh/PnR9NH1wYAV3eSh+dH1wfTopfm5zbjdTdyV6f3BxLCk5KCs0IDp5AWksfTJ7",
      "LzU6NzByZmMpKyU/MzolQiYoYCYoKSQtNjYsMmsxM0VoMiloNXlmIT4iIDAgLCIecXB/I3RxK31uLn5hIG0wBHBwd3R3Li10by8oZ3FuZQVycnlwcSkqe3AucTchPmQHd2wsJXt5ZHhofit7J2g1AGpyL3B6enh/PnR9NH1wMwF1IH4kJn1kejx4e3txPDVQaiMscnBlLHk8Kiw1IzlhBSZ4YXdtJXo5Zw=="
    ]
  },
  {
    "id": "movies-publicmovies",
    "name": "Public Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/public-movies.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH56b2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR4SAQQADxIDHx8ADHlYKSUrP20lejln"
    ]
  },
  {
    "id": "movies-rajdigitalplus",
    "name": "Raj Digital Plus",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/raj-digital-plus.png",
    "s": [
      "LzU6NzByZmMzJT8zNiskVCYsYDUiIj06cTg/eS0zJV0uNytoAiwkJTFjOS51Z2QFdnF2cGwkIDo6Yxs3LwsAbgMoKS43KSUTLyA8JWoyN0IzJDwYcmYkfyp0"
    ]
  },
  {
    "id": "movies-ranacablemovie",
    "name": "Rana Cable Movie",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rana-cable-movie-110e9dc15803799c8158.png",
    "s": [
      "LzU6NzByZmMtLSc3Jj40XSJvKjIgIy0iLGImJCJwBFApIAMoNSEsYys+KDUuLHtHdiB/aC4nJyNxIXojfQ=="
    ]
  },
  {
    "id": "movies-rojamovies",
    "name": "Roja Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/roja-movies.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4QygrLzM1ZiogMDkteTcwPFAzN2E1LCIoOCljIDghOi4fKnI7fw=="
    ]
  },
  {
    "id": "movies-shemaroojosh",
    "name": "Shemaroo Josh",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/shemaroo-josh.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQJ0dmEqIjs9KS1iJGUwZw==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH54eSg+JUUiM2AqcD1x",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR0PBgUIHhADAxkWF3lYKSUrP20lejln"
    ]
  },
  {
    "id": "movies-shubhcinematv",
    "name": "Shubh Cinema TV",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/shubh-cinema-tv.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4UCRsFCwsAAhoBCHkWHht4EwABFQoPAAJwJScyICd4XHQ0dg==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHhweXFmCQFpLH0yew==",
      "LzU6NzByZmM7f3BlNic3SS4meCUiMGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqam4IJCd8JCV8fS45eHs0J2ZiACJ5f3Aient4byh/ZCBwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "movies-sonericinema",
    "name": "Soneri Cinema",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/soneri-cinema-360p.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4UDgACEQEKBREJBBdqDBd8DhUPCBEBDgURYyA4ITouHypyO38="
    ]
  },
  {
    "id": "movies-sonymax",
    "name": "Sony Max",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-max.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiszHCUoNAAkLQk9Zi9GdDU/cC8leD4peSJ4KGwjCQ==",
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiszHCUoNAAhfTAnZzJLdTY+cSg6cD9xIXojfQ==",
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiszHCUoNAAhfTAnZzJLdTY+cSg6cD8Ae3tmajY4VSI5YCpwPXE="
    ]
  },
  {
    "id": "movies-sonymax2",
    "name": "Sony Max 2",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-max-2.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiszHCUoNAAkLQk9Zi9GdDU/cC8leD4peSJ4KGwjCQ==",
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiszHCUoNAAhfTAnZzJLdTY+cSg6cD9xIXojfQ==",
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhckLScTewktbTFffyM4czAjfzgvdSR4KGwjCQ=="
    ]
  },
  {
    "id": "movies-sonypix",
    "name": "Sony Pix",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-pix-hd.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhc5JScTPW41JWRHJXcpI3c6MH0yYiRlMGc="
    ]
  },
  {
    "id": "movies-southstation",
    "name": "South Station",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/south-station.png",
    "s": [
      "LzU6NzByZmM8L2QvMmgsRSIiN38nJ3o9cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoJiEGPTUrJDpwLSNsPWYFFgAff2ksfTJ7"
    ]
  },
  {
    "id": "movies-starmaamovies",
    "name": "Star Maa Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/star-maa-movies.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10KiIpJCMpJSwlayw7WCtuLS82JiIgNj89CSdtYAN/cX53bSV6OWc="
    ]
  },
  {
    "id": "movies-starmoviesselect",
    "name": "Star Movies Select",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/star-movies-select-776284c9b5222ea0ecf1.png",
    "s": [
      "LzU6NzByZmMzJT8zMSl4Qi8gIygtZSotPSAseCs6Igt/dXp0bBs9LS1hJDkzNjNCajIrKyYrPWM2Ii0zPXE7AjJ5"
    ]
  },
  {
    "id": "movies-studioone",
    "name": "Studio One+",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/studio-one.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQNwd2EqIjs9KS1iJGUwZw=="
    ]
  },
  {
    "id": "movies-thalaatv",
    "name": "Thalaa TV",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/thalaa-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwZAFxeC1yentkfzx8fntxO2ADangqc3dlfnhpLixjJmw3BCN3YSoiJiAqOj89eChsIwk=",
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmJjExJBwsKS8lMSEwLXA4ICIpOntlDwACBgJlHRpyGAgbGhQ+UCUzJz4iZz99cCEoJTE6JB5xcH8jdHErfW4ufmEgbTAEcHB3dHcuLXRvLyhncW5lBXJyeXBxKSp7cC9wMnA8blB3bHYkdnpkeGguKnt8amJVaiR4cyJ5eH9ueC0zd3A7UCkoKCIwPGchbDlx"
    ]
  },
  {
    "id": "movies-themovieclub",
    "name": "The Movie Club",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/the-movie-club.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2ETKy0EIyklLBUpKjQeLi8qIjtmJH8qdA==",
      "LzU6NzByZmMsJTp7IjM5UyYtYDcxJy1iLC0kJTAxMUUxbz4rNjtmOm5jPSA1LyRVaDItai44ey0teCo3cW1jSShvI3Q2cA==",
      "LzU6NzByZmM8L2QzKWc5WXAyOix1PTN0cS0iNyg+P0siJWApJjxmOm5jJDcrNjBUNDVhdHR6ey9pfChudGo1AH54Kn4geCwqbHoqYydoZVUmd3YmdXorfGYoeHkmPHtUK3khL3Q7PSdpOTNuajs3AXV1KHInZXF+bS9kYnA9YBwlcXZwbn8rL2p5Lzd1azNVfm59aS57PHQ="
    ]
  },
  {
    "id": "movies-themovieclub2",
    "name": "The Movie Club +2",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/the-movie-club-2.png",
    "s": [
      "LzU6NzByZmM7fy44PCsvAzElKi8wL2cvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXA8K3s8Kz9BMCs/MiF7IipnYx0bBm0JeAlvI3Q2cHYtOz9nNyEsCVIjL3MkJW4oKCxiKjIrYjVX",
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2ETKy0EIyklLBUpKjQeLi8qIjtmJH8qdA==",
      "LzU6NzByZmM8L2QzKWc5WXAyOix1PTN0cS0iNyg+P0siJWApJjxmOm5jJDcrNjBUNDVhdHR6ey9pfChudGo1AH54Kn4geCwqbHoqYydoZVUmd3YmdXorfGYoeHkmPHtUK3khL3Q7PSdpOTNuajs3AXV1KHInZXF+bS9kYnA9YBwlcXZwbn8rL2p5Lzd1azNVfm59aS57PHQ="
    ]
  },
  {
    "id": "movies-tollytv",
    "name": "Tolly TV",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tolly-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwZwIldHl0dixkeW0ventxPTMBanl7dCdlLHw6L3lnd2gzBnd5YSoiJiAqOj89eChsIwk=",
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmJjExJBwsKS8lMSEwLXA4ICIpOntlCA0CHm4cH2ELCQUJDjc3UzUoNyZsPnhjMi06IiAteQd2cCpweip4fT17fjN3OWMGdnh9cyUscXw8LXhidGxiBHR2eXUiK35jZi4rY3A7MFdqdi9wd2V9fz4tZDQmOWEcIiB7dHQtcS5mKXBkajI3Xy4nKzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "movies-wayanadvisionmovies",
    "name": "Wayanad Vision Movies",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wayanad-vision-movies-e71e1066086194408e92.png",
    "s": [
      "LzU6NzByZmMwIiU/Kzp4RiY4LykiLD8lLCUmOGs2OB4vLT1oND4kIyklLCVrMmVEfw=="
    ]
  },
  {
    "id": "movies-zbcinema",
    "name": "ZB Cinema",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zb-cinema.png",
    "s": [
      "LzU6NzByZmMsKTsgIC14Sy4tIiYxKig+Ky1nNSoyeWsFAgcJBgUIYzYiLTM9cTsCMnk="
    ]
  },
  {
    "id": "movies-zeeaction",
    "name": "Zee Action",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zee-action.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoOysiHCkqODYjJwk8bj1TcCwgdDsscToteT54KGwjCQ==",
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoOysiHCkqODYjJwk8bj1TcCwgdDsscToteT4Jcm1mHi4vKiI7ZiR/KnQ="
    ]
  },
  {
    "id": "movies-zeebanglacinema",
    "name": "Zee Bangla Cinema",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zee-bangla-cinema.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoOysiHCooIjggKAkmNjhUKiARInQjJ38rOnEnNWo6SXU7YCpwPXE="
    ]
  },
  {
    "id": "movies-zeecinema",
    "name": "Zee Cinema",
    "category": "movies",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zee-cinema.png",
    "s": [
      "LzU6NzByZmM1eicwMDgjWiQtYCAzKy0icSIsImorP10iHntoLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-tv",
    "name": "&TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tv.png",
    "s": [
      "LzU6NzByZmNsKnxgI2ZvBmk2OzUvZiojMmMkNzYrM0NoJ31xJ3p8KWgpfGQjbjRQfyV5InZ+LC5neXA1c2xgBHFyfHZ3Lnx4bmMcZAMrNQIRNBQ+ciYQIGYOKzsXCgBdfggaAQ5nOSA+NSU/Nit4XHQ0dg=="
    ]
  },
  {
    "id": "entertainment-alankartv",
    "name": "Alankar TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/alankar-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zMSl4RSYzLykkOCU5LGIgOGo+OlApKi81bic7JTglJ3kpNiBUaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "entertainment-alrighttv",
    "name": "Alright! TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/alright-tv.png",
    "s": [
      "LzU6NzByZmM7fyphMzswQHQ1NyI6P2cvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQed3Z/JHN8f3s5Ly1md2tkASQlKHcncCh9PC16Y3drNAhxInxwInl8fXA+PCUuADtUIygvaDV5Zi83LSc4IDN5QzIyJSomLCAtcCssJCg+OFRpLH0yew=="
    ]
  },
  {
    "id": "entertainment-amritatv",
    "name": "Amrita TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/amrita-tv.png",
    "s": [
      "LzU6NzByZmM7KCglLWhiQ3R3NjYzZiogMDktMDcwOEVpLyszbCUoPyspO3gobCMJ",
      "LzU6NzByZmM7KCglLWhiQ3R3NjYzZiogMDktMDcwOEVpLyszbCUoPyspOwl3b2YBaSx9Mns="
    ]
  },
  {
    "id": "entertainment-anandtv",
    "name": "Anand TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/anand-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zazMzVi41PjUsZiojcSUneSQxN18jNThoKiYtKSdiJGUwZw=="
    ]
  },
  {
    "id": "entertainment-andpicture",
    "name": "And Picture",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/and-picture-208f991fbcdf5e4545b9.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoICAjHDggLys5OzM2AD5VGCJ3MCh9Py5tPjluKCZlRWksfTJ7"
    ]
  },
  {
    "id": "entertainment-andtv",
    "name": "And TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/and-tv-af1a6839d33bb0bcceb7.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoICAjHDw/EzcoFiVzKSwDKzF3MzR9JyFsJ2c7dipu"
    ]
  },
  {
    "id": "entertainment-anjantv",
    "name": "Anjan TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/anjan-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidWl4RSYvKSg3PmclMWM4DzwdblcfFw8JCQkHGAljIDghOi4fKnI7fw==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQh+cmEqIjs9KS1iJGUwZw=="
    ]
  },
  {
    "id": "entertainment-apnapunjabtvcanada",
    "name": "Apna Punjab TV (Canada)",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/apna-punjab-tv.png",
    "s": [
      "LzU6NzByZmMvIDwlazg/ViYjJzMgLCdiMSk9eSk2IFRqMjo1JikkYz48JzdoLyNfLSAsagt7OglwPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "entertainment-apnapunjabtvindia",
    "name": "Apna Punjab TV (India)",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/apna-punjab-tv-india-23af30c75dadda3dde96.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4GEQAGEx0HBh4OZgUEEh9lBg4cDgQBB2M2Ii0zPXE7AjJ5"
    ]
  },
  {
    "id": "entertainment-asianet",
    "name": "Asianet",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/asianet-576p.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10NDcpOy0sJSg4ICt4QiooImggIDwiNCAgJTEANAB+c3Z3c3hnIWw5cQ==",
      "LzU6NzByZmMtLT54IjYiWTIjOzQmOiojMTgsODFxNV4qbi8qIjIsNTA5OyUgMzAeJiUvNzchPylyPz0kID47QmgzKyEwZyEpPig6eSg+P19oMjo1JikkP3AlJ3kcKiZBExdhBjAhKCI6OAESazJlRH8=",
      "LzU6NzByZmMzJToiJCx7XHQ0dmkkIT0kKi5nPypwP0EzN2F2cXBnfWZieGF2cWcBfXl2f3tnCB8WDQcTERcSHypyO38="
    ]
  },
  {
    "id": "entertainment-asianetmiddleeast",
    "name": "Asianet Middle East",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/asianet-middle-east-576p.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4GEgcGDQ0dARYIDRoAGhdiE24dBg4BHQ0QHgARDBF5WCklKz9tJXo5Zw==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHpwYWoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-b4ukadak",
    "name": "B4U Kadak",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/b4u-kadak.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmFHEKHXADAAVoDBoACxYCZj8rOzNJaSx9Mns=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQN1dmEqIjs9KS1iJGUwZw==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHh9eXFrCQFpLH0yew=="
    ]
  },
  {
    "id": "entertainment-bollywoodmasala",
    "name": "Bollywood Masala",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bollywood-masala-a6b8705b09a523f7b504.png",
    "s": [
      "LzU6NzByZmMsIy83Nit7XSBvOCAgLCdiMSk9eTYwMFA0NT4rIjEmOStjfmN0aWUAJCdjcCJ4LWFseX8zaGlhByJsLH93Ky8pPHx6ZXxuCQEYCQIUbCUoIjYqLCUxcTsCMnk=",
      "LzU6NzByZmMzLSQ+JCx4XyI1YSUsJCU1KCMmMig+JVArIGEuLSwsNHEheiN9"
    ]
  },
  {
    "id": "entertainment-citychannel",
    "name": "City Channel",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/city-channel-ccf4f79ac480e997303f.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eVIuNTczNXpwfmtjIDghOi4fKnI7fw=="
    ]
  },
  {
    "id": "entertainment-cityvisionkannur",
    "name": "City Vision Kannur",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/city-vision-kannur-9ecc98dce4b989c0f5ad.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eVIuNTcsIiYnOS0vICI8cD9fIyQ2aS57PHQ="
    ]
  },
  {
    "id": "entertainment-colors",
    "name": "Colors",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-3cfc323d7c.png",
    "s": [
      "LzU6NzByZmMtLT54IjYiWTIjOzQmOiojMTgsODFxNV4qbi8qIjIsNTA5OyUgMzAeJiUvNzchPylyPz0kID47QmgzKyEwZyEpPig6eSg+P19oMjo1JikkP3A/LnkcKiZBExdhBCwkJj4sDRkXBnE7AjJ5"
    ]
  },
  {
    "id": "entertainment-colorsgujarati",
    "name": "Colors Gujarati",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-gujarati-9c6989199e.png",
    "s": [
      "LzU6NzByZmMtLT54IjYiWTIjOzQmOiojMTgsODFxNV4qbi8qIjIsNTA5OyUgMzAeJiUvNzchPylyPz0kID47QmgzKyEwZyEpPig6eSg+P19oMjo1JikkP3AlJ3kcKiZBExdhBCwkJj4sCzw8JC03RS5vI3Q2cA=="
    ]
  },
  {
    "id": "entertainment-colorskannada",
    "name": "Colors Kannada",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-kannada.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10JCwkJj4sJyg4Kz4yUC8lf2kwJSAgcDwlNzwzP0IzbyN0NnA="
    ]
  },
  {
    "id": "entertainment-colorsmarathi",
    "name": "Colors Marathi",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-marathi.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10JCwkJj4sISgkJCs+WC8lYDQuISVjLyAoLyk2JUVpLH0yew=="
    ]
  },
  {
    "id": "entertainment-colorsmena",
    "name": "Colors MENA",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-mena.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10JCwkJj4sISx4NjI/XWgxIiY6JCA/K2IkZTBn"
    ]
  },
  {
    "id": "entertainment-colorsrishtey",
    "name": "Colors Rishtey",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-rishtey.png",
    "s": [
      "LzU6NzByZmMyLSc3MSl4UCwgIyYqMiwocSIsImpvbwF/c31oMCUgIGU+ICUxNzNIJiwrNSorKGIsISA6ai86UD4tJzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "entertainment-colorssuper",
    "name": "Colors Super",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-super-146c14b1.png",
    "s": [
      "LzU6NzByZmM7fTs1fWk4RjAidyEiL2cvMyM8MiMtOV8zbyAiN2d7em97e2VqLDtYK3stKC8nOz8sOTkzN254QiooImgzJCg1MyU6ImsyZUR/fiYjLTw6cSw4dGdybGMJfnl4f3o2LDQvcXhudmpuCH93dn89KSogYmY3Pig+NQwhdCgicXx+fmsqLGZwa24AInJ2c3IucCk9eSg0fTowVSIkfiZwLC10bHp9YyQ6b1UkJ3pydHh6Kmp+fDQkPWFT"
    ]
  },
  {
    "id": "entertainment-colorstamil",
    "name": "Colors Tamil",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/colors-tamil.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10JCwkJj4sOCg7LDM+VXZwYDQuISVjLyAoLyk2JUVpLH0yew==",
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10JCwkJj4sOCg7LDM+VXZwYDQuISVjPCQ8OC4zP0IzHix1dXpxfG98Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-comedytadka",
    "name": "Comedy Tadka",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/comedy-tadka-4e70c883d7eefbe854f0.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmASwsM3x0FHYYcX9mPzAqKCUxcDVdIiAgLy87ZiE+Pz0zN3E7AjJ5"
    ]
  },
  {
    "id": "entertainment-dangal",
    "name": "Dangal",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dangal.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB2dX9oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH1+eSg+JUUiM2AqcD1x",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQoGDQ8IAHAlJzIgJ3hcdDR2"
    ]
  },
  {
    "id": "entertainment-dangal2",
    "name": "Dangal 2",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dangal-2.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmEgQREXALc2EIEQEOBRFjIDghOi4fKnI7fw==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB2dX9oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH1xeSg+JUUiM2AqcD1x"
    ]
  },
  {
    "id": "entertainment-ddarunprabha",
    "name": "DD Arun Prabha",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-arun-prabha.png",
    "s": [
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqbGYJcnR4I3ouLX1teH83IT1iBn4kKHdyeih/Zi4rMCBwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddassam",
    "name": "DD Assam",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-assam.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHp+ZGoyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqO2UJdyMociB5f3s9eHpnfD5iByQlKn9xeH0uPH5/NHdwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddchandana",
    "name": "DD Chandana",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-chandana.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQN/biMmMDwsPnEheiN9",
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqbzUIf3F6cnYseyo9eCtgfD01UnFzfXJ0fHwpOnp5ZXxwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddchhattisgarh",
    "name": "DD Chhattisgarh",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-chhattisgarh.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBybiMmMDwsPnEheiN9",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqamYGf3F2dHtweC48eHFvID5nBSF1LX92LX4tPSl9MnNwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddgirnar",
    "name": "DD Girnar",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-girnar.png",
    "s": [
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqamMJISUsfiItKy5qeCs0cD00UyFxLSIneHp6Z3p4Yn1wP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddgoa",
    "name": "DD Goa",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-goa.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH9/YWoyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqOmNTfiUsdiAreHRreHlgJz1vBnZ0dyMiei99bXwvb3RwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddharyana",
    "name": "DD Haryana",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-haryana.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHlxZmoyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqZmMBISJ4fnV+f3hoeHpjdD0yVHcgfXUhcX98by9xZnFwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddhimachalpradesh",
    "name": "DD Himachal Pradesh",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-himachal-pradesh.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHl+Y2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqPjBVdSR9dHYqeS4+eHkzJ2Y0VSFwfn51eXh0PHosMiBwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddjharkhand",
    "name": "DD Jharkhand",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-jharkhand.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBxcHloLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqOm5SdHZ6diVwKn1qeC1ldGdjCXRwKHMme3h7aHsvNHdwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddkashir",
    "name": "DD Kashir",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-kashir.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBxbiMmMDwsPnEheiN9",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqZzcEfiB2dXstcXw8eHAydWZjCX5ze352eCopPHx7ZnFwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddmadhyapradesh",
    "name": "DD Madhya Pradesh",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-madhya-pradesh.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EjJyUoKDc1KCY3PjJUNClhLi0sLDRxIXojfQ==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQJ2biMmMDwsPnEheiN9",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqPWMDcncsdHp5KHs8eCgzc2ZhBnJyeyV0ey8oaSp8b3RwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddmalayalam",
    "name": "DD Malayalam",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-malayalam.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHpxZmoyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqPGUAdHd5cyUuKik7eCpvJGZmV3YjLCZ3e38oOX4rbydwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddmanipur",
    "name": "DD Manipur",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-manipur.png",
    "s": [
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqZzQGciAoJHV9fno5eHxmIGcwBHJ1LHEgcH57aXR4MndwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddmeghalaya",
    "name": "DD Meghalaya",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-meghalaya.png",
    "s": [
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqazAJdiMtfyd5eig7eHA0cWdiVSZye357cCguPXR+ZHxwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddmizoram",
    "name": "DD Mizoram",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-mizoram.png",
    "s": [
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqOjNQc3ktcSF+eHxoeHljdz5kVyZ5e3RxLi97ZnkvMHRwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddnagaland",
    "name": "DD Nagaland",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-nagaland.png",
    "s": [
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqbW9SfnMrdyEtL3VqeChgIWY0AX5xdiNyKix+Zi94MHVwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddnational",
    "name": "DD National",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-national.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EDBwYoODYjJzcpcD9fIyQ2aS57PHQ=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB2biMmMDwsPnEheiN9",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH18eSg+JUUiM2AqcD1x"
    ]
  },
  {
    "id": "entertainment-ddodia",
    "name": "DD Odia",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-odia.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EjJyctJSYtZj8rOzNJaSx9Mns=",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqOjAFIiB4dHEqfns+eHFmID0yBnBwfnF6fnEtPnVwN3xwP18jJDZpLns8dA==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH9xYmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddpunjabi",
    "name": "DD Punjabi",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-punjabi.png",
    "s": [
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqOzcJdXAtdXcpfHU7eCxjcmZgAXN4eSYmKSotZyorZXZwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddrajasthan",
    "name": "DD Rajasthan",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-rajasthan.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQJzbiMmMDwsPnEheiN9",
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqajQHJSMsIXVwey5oeHgzJj0zA3B4KHB2KX0tZi16M3NwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddsahyadri",
    "name": "DD Sahyadri",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-sahyadri.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH1xYWoyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqaWBVJCJ9IiEteHRteH1hJz5iA39yeSJ0fH8vOXwqYSZwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddsaptagiri",
    "name": "DD Saptagiri",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-saptagiri.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQN1biMmMDwsPnEheiN9",
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqbWBUfnB7I3UseH49eChmc2dkAyR0K3RwK3l0ZyktY3NwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddtamil",
    "name": "DD Tamil",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-tamil.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBwcnloLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHp+b2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fiU9cCpjCDMvPXB3K2cvMyM8MiMtOV8zbyAiN2cmOStjP2dqPjRXc3csdndwfXs6eHxifGYwBSZ1eSFwKXAtOSlwZSFwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddurdu",
    "name": "DD Urdu",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-urdu.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQloLC80Ny07YjJ/PG4=",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqZjQIdiR3d3N/LHtqeC00dmY3CSVyfCR1Ki8vai57YiRwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-dduttarpradesh",
    "name": "DD Uttar Pradesh",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-uttar-pradesh.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQJxbiMmMDwsPnEheiN9",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqaGZVcyd4f3R8Ly1peHlldz5gCXIkfXZxe3x+byp5YSFwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-dduttarakhand",
    "name": "DD Uttarakhand",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-uttarakhand.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBwbiMmMDwsPnEheiN9",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqPmEBdHN9JHZ+KC9peH41dz5uUn8nLXR3LX0vaH9wZ3dwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ddyadagiri",
    "name": "DD Yadagiri",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dd-yadagiri.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQN2biMmMDwsPnEheiN9",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHp+bmoyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqPG4IISB4I3UufHRpeCg1d2ZgBncleCF6eSouaCl6ZCRwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-desichannel",
    "name": "Desi Channel",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/desi-channel.png",
    "s": [
      "LzU6NzByZmM7KTo/Jjc3XykkImkoKSsgOiMnM2s8OVxoJSs0KishLTEiLDpqMjdCMyQ8aS57PHQ=",
      "LzU6NzByZmMzJT8zNiskVCYsYDItJCAhNjgsMiY7OB8kLiNoIi8kYTsvZjIgLD8cJCkvKS0tJWM2Ii0zPXE7AjJ5"
    ]
  },
  {
    "id": "entertainment-drishyatv",
    "name": "Drishya TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/drishya-tv-77559c4cddec4f3b15ea.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eVU1KD0vOil8fGl8Zj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "entertainment-drisyatv",
    "name": "Drisya TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/drisya-tv-5223fe671a054e0ca930.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eVU1KD0vOikiLS05JzciPiZQKy03aComLSknYiRlMGc="
    ]
  },
  {
    "id": "entertainment-e24",
    "name": "E24",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/e24.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQt1d2cgIjspMXgobCMJ",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH18b2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM+IS5ndmliAmogIyBye394bC97eyQyMUErNX53cn5nPDMtMDkwK3hfKDZ9aSIlKCs2Yj0gaislHCI0YzByZSd+cDwlNzwzP0Izbi8qJHl6emt/ZDcoOGcCcXV9JHFlKCE4PCUidW9nB2gxIiY6JCA/K2IkZTBn"
    ]
  },
  {
    "id": "entertainment-epicbharat",
    "name": "Epic Bharat",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/epic-bharat.png",
    "s": [
      "LzU6NzByZmMyOSQidWl4RSYvKSg3PmclMWM4DzwdblcfFwsXCgsdGnAlJzIgJ3hcdDR2",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHh+Z2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM6PCA1KjEgWWkgJSYuKSA2OihnOCAreV0uNytoLSkzLS0tZjskLCJUNW8jdDZw"
    ]
  },
  {
    "id": "entertainment-epicbharatdigital",
    "name": "Epic Bharat Digital",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/epic-bharat-digital-67aee5508b31a1940934.png",
    "s": [
      "LzU6NzByZmM7OH0mNjgsCHUgOSR2ZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkBcHAtd3d+fio8KHlkcW1mUiMnfiN7KXgvPn98ZHE9bwckc3kmcn14YzEtKCwkLTduMzdhKiI7PSktYiRlMGc="
    ]
  },
  {
    "id": "entertainment-epictvdigital",
    "name": "Epic TV Digital",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/epic-tv-digital-1080p.png",
    "s": [
      "LzU6NzByZmM7fS85ITo6BCErPiJ7KmcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXA8K3tzZyQIMSd3c3p4MThtYyQ3NiszQ2ksfTJ7dygoLGIoMjYANVUpfC0hZSktP3EvLTh4PDA="
    ]
  },
  {
    "id": "entertainment-etvcomedy",
    "name": "ETV Comedy",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/etv-comedy.png",
    "s": [
      "LzU6NzByZmM8L2QhLDpuW384eH4nejw1cS0iNyg+P0siJWApJjxmGwgOAHkEMjdWLm4LExUXCiMyKS0vGhYYHjctLz4vITo4cSF6I30=",
      "LzU6NzByZmM8L2QhLDpuW384eH4nejw1cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoKD9Ufyt2PnVxLX4qNWYBEh0fHgYsLyAqZwwYCRMKOSg6MkgYCABoMyQoNTMlOiJrMmVEfw=="
    ]
  },
  {
    "id": "entertainment-etvjosh",
    "name": "ETV Josh",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/etv-josh.png",
    "s": [
      "LzU6NzByZmM8L2QjPDdnXjB0NCg2JyAjcS0iNyg+P0siJWApJjxmGwgOAHkEMjdWLm4LExUXAyMsJBYfC3AmXSY4Ii4wPGchbDlx",
      "LzU6NzByZmM8L2QjPDdnXjB0NCg2JyAjcS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoKi9Zdi45cjknPCM2I2YBEh0fHgYsLyAqZwwYCRMDOTY3CXgJbj4rIjElJSw4Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-etvlife",
    "name": "ETV Life",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/etv-life.png",
    "s": [
      "LzU6NzByZmM7fi0xIDwwXisvIyEgPmcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQefiV6dCYpKi06KHhvfDluVXJ5dnR6en4paC0sMHBuYlB/IH5/Jnl5dHAJHQAaEx93Ah4GdXV8ZHkALyU5MDsJWCluJyknLTFiMn88bg=="
    ]
  },
  {
    "id": "entertainment-etvplus",
    "name": "ETV Plus",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/etv-plus-hd-1080p.png",
    "s": [
      "LzU6NzByZmM7fTgnPy0uUnAqPiVzPWcvMyM8MiMtOV8zbyAiN2c/fXB5eTN2PjMHdXEsI3V8cHo8Lno3JmtkCHMidnB0K3p6PmMoPzcrAnBxEw9pLns8dA=="
    ]
  },
  {
    "id": "entertainment-etvtelugu",
    "name": "ETV Telugu",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/etv-telugu-hd-1080p.png",
    "s": [
      "LzU6NzByZmM7fTg9LSplACx4KSEvIWcvMyM8MiMtOV8zbyAiN2c/fXAtcWZ0bGcFIXl7f3p8Ky1tdHBmd2YyA3QgLyJ2f3AtaGMoPzcrZwcMEhlpLns8dA=="
    ]
  },
  {
    "id": "entertainment-faktmarathi",
    "name": "Fakt Marathi",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fakt-marathi.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cX51bCUoPyspO3gobCMJ",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH1xbmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-fast1",
    "name": "Fast1",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fast1.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cX5/bCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "entertainment-flowersus",
    "name": "Flowers US",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/flowers-us.png",
    "s": [
      "LzU6NzByZmMmOTkmKDoyRSYuPC4xLWctNC0kNywlM1VpLyszbD54YzItOiIgLXlQdyV+d3R7eH49Ki1vfDxiBiF2eCV0fygpbXorZyY8MlAmJHlxICp4YzkgJiEgLSVuKSgjGCs8PTwsY3ljdWpkA2gnIig0LTs/cDwlNzwzP0IzbyN0NnA="
    ]
  },
  {
    "id": "entertainment-gangaurtv",
    "name": "Gangaur TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/gangaur-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQkGDQ8IGQ0YH3ksMTJUP28jdDZw",
      "LzU6NzByZmMvLi43Kzg3RDVvOS4wLTkgPjUmIzFxNV4qbgkmLS8oOS1jJDc2KzNDaSx9Mns=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1c39oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-gtcpunjabi",
    "name": "GTC Punjabi",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/gtc-punjabi.png",
    "s": [
      "LzU6NzByZmM8KCd4KisiXS43K2kgJ2clMWMuIiYvI18tICwubCEnKDo0Zzt2Km4=",
      "LzU6NzByZmMxKSYiM3E5RTMtJzEmZiojcSUneSIrNUEyLyQmISFmJTEoLC5rMmVEfw==",
      "LzU6NzByZmM4OCp7PComQWk3KSQnJmciOjhmICIzP0cibD0sbnp8eGd8fnksMTJUP28jdDZw"
    ]
  },
  {
    "id": "entertainment-gtcpunjabiuk",
    "name": "GTC Punjabi UK",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/gtc-punjabi.png",
    "s": [
      "LzU6NzByZmMxKSYiM3E5RTMtJzEmZiojcSUneSIrNUEyLyQmISE8J3AlJzIgJ3hcdDR2"
    ]
  },
  {
    "id": "entertainment-gtcpunjabius",
    "name": "GTC Punjabi US",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/gtc-punjabi.png",
    "s": [
      "LzU6NzByZmMxKSYiM3E5RTMtJzEmZiojcSUneSIrNUEyLyQmISE8Pz5jIDghOi4fKnI7fw=="
    ]
  },
  {
    "id": "entertainment-hidost",
    "name": "Hi Dost!",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hi-dost.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQN1dWEqIjs9KS1iJGUwZw=="
    ]
  },
  {
    "id": "entertainment-indywoodtv",
    "name": "Indywood TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/indywood-tv.png",
    "s": [
      "LzU6NzByZmNrfz4kPzU4QTYuNiJuICU/ciAgICBxIVwpIiopbSYsOHAlJzI8KDleI24nKScxPiMwKD0gajY4VSI5YCpwPXE="
    ]
  },
  {
    "id": "entertainment-jonack",
    "name": "Jonack",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/jonack.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cX5xbCUoPyspO3gobCMJ",
      "LzU6NzByZmM8KCd4NjI3QzMyOjUmKSRiKSUtMypwJVwmMzo0NzosLTJhPCVqNTlfJiolaCknJy00J2YmKT4vXS4yOmkuezx0"
    ]
  },
  {
    "id": "entertainment-k7keralamchannel",
    "name": "K7 Keralam Channel",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/k7-keralam-channel-46beb3882d21a7547993.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eVoiMy8rIiV7e2t+Zj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "entertainment-kairalitv",
    "name": "Kairali TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kairali-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmHQQWBHALCGEIEQEOBRFjIDghOi4fKnI7fw==",
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspcgUGChoIABZjIDghOi4fKnI7fw=="
    ]
  },
  {
    "id": "entertainment-kalaignartv",
    "name": "Kalaignar TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kalaignar-tv-82de1b8f.png",
    "s": [
      "LzU6NzByZmMsKS47IDEiHz40PjcgLCdiMSk9eXdrZgB1c2EsIiQoJTgiKCQxKXlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "entertainment-kappatv",
    "name": "Kappa TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kappa-tv.png",
    "s": [
      "LzU6NzByZmM7fSQlIDU6XjBwOnQvfGcvMyM8MiMtOV8zbyAiN2cvOD5jIjc1LzdFMW4+KyIxJSUsOGc7dipu",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB2c31oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-kasargodvision",
    "name": "Kasargod Vision",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kasargod-vision-9087ad218648d7b61827.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eVomMi81Ii8mKCk/J3ksMTJUP28jdDZw"
    ]
  },
  {
    "id": "entertainment-kcmindia",
    "name": "KCM India",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kcm-india-14b4e9cf80.png",
    "s": [
      "LzU6NzByZmM+IS5md25jCGogIyBzenh5Zi9+ezY+O0IyLylqKiZkeG98eHg1MzdIKDQ6NG0mJjtxLSQ3IjZ4RTFuPisiMSUlLDhmNyg4ZgN2dHdqKCsuIDAuKDpoNDVcajIvKjA9Jys2ImYmKT4vXS4yOmkuezx0"
    ]
  },
  {
    "id": "entertainment-kcnkasargod",
    "name": "KCN Kasargod",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kcn-kasargod-32b58ffed02e7a179d50.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eVokLyU0MS8mKHAlJzIgJ3hcdDR2"
    ]
  },
  {
    "id": "entertainment-keralavision",
    "name": "Kerala Vision",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kerala-vision.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4MBBwGDwkfBQwFBhhqDBd8DhUPCBEBDgURYyA4ITouHypyO38=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQNzcmEqIjs9KS1iJGUwZw=="
    ]
  },
  {
    "id": "entertainment-mahapunjabi",
    "name": "Maha Punjabi",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/maha-punjabi.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQByc39oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-manoranjangrand",
    "name": "Manoranjan Grand",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/manoranjan-grand.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmGwQRGWMGDwQGDQ8bDREIZhkXFhF4CW4nKSctMWIyfzxu",
      "LzU6NzByZmMyOSQidWl4RSYvKSg3PmclMWM4DzwdblcfFwMGDQcbDREGCBgCDRd/A24nKSctMWIyfzxu",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cH9oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-manoranjantv",
    "name": "Manoranjan TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/manoranjan-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmGwQRGWMGDwQGDRwfYxAeABEMEXlYKSUrP20lejln",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cH1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-mazhavilmanorama",
    "name": "Mazhavil Manorama",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mazhavil-manorama.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBzdndoLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH59Y2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqPjIHJHR3JiAseX89eCtjJGZvA38kfXUnfy8pOnp/MidwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-mbctv",
    "name": "MBC TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mbc-tv.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cHloLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-mksix",
    "name": "MK Six",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mk-six.png",
    "s": [
      "LzU6NzByZmMyOSQidWl4RSYvKSg3PmclMWM4DzwdblcfFwMMEAERYzYiLTM9cTsCMnk=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1dH1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-mtvindia",
    "name": "MTV India",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mtv-india-hd-720p.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10Kjc+ICI7JSh4NjI/XWgxIiY6JCA/K2IkZTBn"
    ]
  },
  {
    "id": "entertainment-mtvlocal",
    "name": "MTV Local",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mtv.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EKFx5mJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "entertainment-nattuvartha",
    "name": "Nattuvartha",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nattuvartha-38a552ca8800a418de29.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eV8mNToyNSk7ODctfG9xanlFNSAtLDBlP30+fWY7KjE5HypyO38="
    ]
  },
  {
    "id": "entertainment-networkpayyanur",
    "name": "Network Payyanur",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/network-payyanur-667fe08c3f3ac0d03d4f.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eV8iNTkoMSM5LSY1KDgwLXlYKSUrP20lejln"
    ]
  },
  {
    "id": "entertainment-newvision",
    "name": "New Vision",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/new-vision-e4ea60bbeb3674e20755.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eV8iNjguMCEmIm11e2JqNjhVIjlgKnA9cQ=="
    ]
  },
  {
    "id": "entertainment-ntctv",
    "name": "NTC TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ntc-tv.png",
    "s": [
      "LzU6NzByZmM4LSU3PSY5RTNvIi41LWYkMz9mODEpeFx0NHY="
    ]
  },
  {
    "id": "entertainment-ntvmalayalam",
    "name": "NTV Malayalam",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ntv-malayalam.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XSgmJyQrJzo4cSUneQsLAB4rKDgibCshOTEnJT82KwlGdnV8d3F7fXhueWc7dipu"
    ]
  },
  {
    "id": "entertainment-pasandtv",
    "name": "Pasand TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pasand-tv.png",
    "s": [
      "LzU6NzByZmM7fSQlIDU6XjBwOnQvfGcvMyM8MiMtOV8zbyAiN2cvOD5jOTc2PjhVaDEiJjokID8rYiRlMGc=",
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspch4GEAkHCAsaZj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "entertainment-peartv",
    "name": "Pear TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pear-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspch4CAhodGnAlJzIgJ3hcdDR2",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHpwY2oyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-pitaaracomedy",
    "name": "Pitaara Comedy",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pitaara-comedy.png",
    "s": [
      "LzU6NzByZmMvJT03JC03HCsmYDEkKy0icSIsImopZx4xJiIuNS1kPzRhe2dya24IaDEiJjokID8rYiRlMGc=",
      "LzU6NzByZmMpK2QmLCs3UDUgOjE6PTk8cS0iNyg+P0siJWApJjxmPCsiO3s8KiZBMzdhMyo8JSlyHCAiJD4kUBgCISomLDBjKX1mOyQsIlQ1bnh2cix+dT19eDRyaDMDIXR5dnp7fSo7dHk1JG5iAHR1e3R0f3stPHtmICIzP0cibD0sbnt9f2l+f3k1MzdIKyg9M20lejln",
      "LzU6NzByZmM1LScvJHImWDMgLzUiJCA6OmIoPSQyN1g9JCppLS09Yy84JyRoMjlfLjUhNSomLmMpfWYgIjM/RyJsPSxuenh7a3RweSk2IFRoESczIik7LRwjJDMhJgkAcm4tLzYmIj9xIXojfQ=="
    ]
  },
  {
    "id": "entertainment-polimertv",
    "name": "Polimer TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/polimer-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR4IDwEECQ0YH3ksMTJUP28jdDZw",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1dX9oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMtLT54IjYiWTIjOzQmOiojMTgsODFxNV4qbi8qIjIsNTA5OyUgMzAeJiUvNzchPylyPz0kID47QmgzKyEwZyEpPig6eSg+P19oMjo1JikkP3AlJ3kcKiZBExdhFywkICE6Ph0AazJlRH8="
    ]
  },
  {
    "id": "entertainment-pravasichannel",
    "name": "Pravasi Channel",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pravasi-channel.png",
    "s": [
      "LzU6NzByZmMyei4yJCkzQSMvd3RuICU/ciAgICBxY1IiLzo0ICwnYjwjJHk1LTdHJjInaCd4LS46dXhjdWZnVXNxfiUncCwpaCp7YSNvYQh2cn50bTstPHA8JTc8Mz9CM28jdDZw"
    ]
  },
  {
    "id": "entertainment-ptcpunjabi",
    "name": "PTC Punjabi",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ptc-punjabi.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmBhEcBmQJCw8FCmcGHhYLABhqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR4TABgcAhUNCx9qNjhVIjlgKnA9cQ==",
      "LzU6NzByZmM7fzgldjtkQywpKDYxPGcvMyM8MiMtOV8zbyAiN2cmOStjP2dqbDMDdSB3JHF/cSg9eCxlID1hBn4gKCN3eix4bi55N3NwP18jJDZpLns8dA=="
    ]
  },
  {
    "id": "entertainment-ptcpunjabigold",
    "name": "PTC Punjabi Gold",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ptc-punjabi-gold.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmBhEcBmQJCw8FCg8GABtjBgQMGB9/aCggIyYwZyFsOXE=",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR4TABgcAhUNCx8CEBp1aCggIyYwZyFsOXE=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH1+YGoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-punjabplus",
    "name": "Punjab Plus",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/verified-punjab-plus-1080p-8d4d950f36.png",
    "s": [
      "LzU6NzByZmMvOSc8JD0mXTIyOjFtKSItMi0gLCA7eF8iNWE3NiYjLT08JSM2KyAeKiA9MyY6ZyFsOXE="
    ]
  },
  {
    "id": "entertainment-punjabishorts",
    "name": "Punjabi Shorts",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/punjabi-shorts.png",
    "s": [
      "LzU6NzByZmM4OCp4KisiXS43K2kgJ2clMWM5Iys1N1M0KSE1N2cgIjspMXgobCMJ",
      "LzU6NzByZmMpKyU/MzolQiYoYCYoKSQtNjYsMmsxM0VoMTopMWUwOS88PSBqKz9FKyRjFzYmIy09JRYFLTAkRTRuJylsPnhjMi06IiAteQd2cCpweip4fT17fjN3OWMGdnh9cyUscXw8LXhidGxiBHR2eXUiK35jbXsqZSM7YVBqI352JWV9Lm98ZDcmb2UccnR5JiB/fi08KH1hajY4VSI5YCpwPXE="
    ]
  },
  {
    "id": "entertainment-punjabitv",
    "name": "Punjabi TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/punjabi-tv-9b4d7425b3.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4XFAANAgoAGAljGhcIFgJwCBMHAAoGZiUxKCwuazJlRH8="
    ]
  },
  {
    "id": "entertainment-puthuyugamtv",
    "name": "Puthuyugam TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/puthuyugam-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR4SFwAcFQoLCBsRCXlYKSUrP20lejln"
    ]
  },
  {
    "id": "entertainment-qtv",
    "name": "Q TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/q-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidWp4RSYvKSg3PmclMWNxYQs6F30/cxoPBhlmJTEoLC5rMmVEfw==",
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4TCQsWbBsIARYYCBkXFhF4CW4nKSctMWIyfzxu",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH58eSg+JUUiM2AqcD1x"
    ]
  },
  {
    "id": "entertainment-rajtv",
    "name": "Raj TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/raj-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zNiskVCYsYDUiIj06cTg/eS0zJV0uNytoAiwkJTFjOS51Z2QFdnF2cGwkIDo6YxsXDwsAHiogPTMmOhZ9cSF6I30="
    ]
  },
  {
    "id": "entertainment-rang",
    "name": "Rang",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rang.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cX9wbCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "entertainment-rangrangoli",
    "name": "Rang Rangoli",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rang-rangoli-custom.png",
    "s": [
      "LzU6NzByZmMzJT8zazo9UCozLyg3PGcvMCFmJDdwJENoNycjJidnIWw5cQ=="
    ]
  },
  {
    "id": "entertainment-rengoni",
    "name": "Rengoni",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rengoni.png",
    "s": [
      "LzU6NzByZmM7fSQlIDU6XjBwOnQvfGcvMyM8MiMtOV8zbyAiN2cvOD5jOzMrODlfLjU4aDMkKDUzJToiazJlRH8=",
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmBAAREX4JCGEIEQEOBRFjIDghOi4fKnI7fw==",
      "LzU6NzByZmMyOSQidWp4RSYvKSg3PmclMWNxYQs6F30/cxwCDQ8GAhZjIDghOi4fKnI7fw=="
    ]
  },
  {
    "id": "entertainment-rktv",
    "name": "RK TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rk-tv-a1dc3f858f40faafe983.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EVCBwfYzYiLTM9cTsCMnk="
    ]
  },
  {
    "id": "entertainment-rojatv",
    "name": "Roja TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/roja-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zay05WyY1OGkgJCY5O2M7OS8+IkdoMyEtIjw/YzYiLTM9cTsCMnk="
    ]
  },
  {
    "id": "entertainment-sanatv",
    "name": "Sana TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sana-tv.png",
    "s": [
      "LzU6NzByZmM4LSU3PSY5RTNvIi41LWYkMz9mJSQxN0UxbyN0NnA=",
      "LzU6NzByZmMpKyU/MzolQiYoYCYoKSQtNjYsMmsxM0VoND1oNXlmIT4/PTM3cGAAdiV5fiF5eC5oeyxkI2phAH5yeiEncHkvPn19Z3ZrYwJwdnwmIH9mLmkocDN9aWIcIiJ/cW58eHw+YXFmcTt7UiQndiF0enkuOS0oeSwxMlQ/byN0NnA="
    ]
  },
  {
    "id": "entertainment-shemaroomarathibana",
    "name": "Shemaroo Marathi Bana",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/shemaroo-marathi-bana.png",
    "s": [
      "LzU6NzByZmM+JTsiIDM3QTdvPS8mJSg+MCNnNSoyeVwmMy8zKyErLTEtZiUoNjoLKiA8JjcgIC4+Iig3IS94QiooImgzJCg1MyU6ImsyZUR/"
    ]
  },
  {
    "id": "entertainment-shemarootv",
    "name": "Shemaroo TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/shemaroo-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmBQ0aG3AVDgETFWcGHhYLABhqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmMyOSQidWl4RSYvKSg3PmclMWM4DzwdblcfFx0PBgUIHhADHQBqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH5+YmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-shemarooumang",
    "name": "Shemaroo Umang",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/shemaroo-umang.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmBQ0aG3AVDgESDgkHC3ADGx8CFhgeLi8qIjtmJH8qdA==",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR0PBgUIHhADHBsEEREeLi8qIjtmJH8qdA==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH58bmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-sirikannada",
    "name": "Siri Kannada",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/siri-kannada.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4UCBwOCAkHAh4ICHkWHht4EwABFQoPAAJwJScyICd4XHQ0dg=="
    ]
  },
  {
    "id": "entertainment-sirippolitv",
    "name": "Sirippoli TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sirippoli-tv.png",
    "s": [
      "LzU6NzByZmMsKS47IDEiHz40PjcgLCdiMSk9eXdrZgB1c2E0KjogPDAgIHk1MzdIKyg9M20lejln"
    ]
  },
  {
    "id": "entertainment-sonyentertainment",
    "name": "Sony Entertainment",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-entertainment-tv.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhcsIisTITIaNGFfKng+P3E5PngpNnE3azJlRH8="
    ]
  },
  {
    "id": "entertainment-sonykal",
    "name": "Sony KAL",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-kal.png",
    "s": [
      "LzU6NzByZmMoOTs6NjA4SDcoLTM2Oiw/KzpnMSkwNFArbzo1IiY6ITY4ZzosKTMeLy09aHVwLSk6Lng1dW1lCSQlL39xLC95a38tMmopZx40MToYMCcnNTQtJQl0cDpWGDQ9aC8pPSksOGY7JDY4Hi8tPWgzJCg1MyU6ImsyZUR/",
      "LzU6NzByZmM6e340IDlvU2k2OzUvZiojMmMkNzYrM0NoJ31xJ3p8KWgpfGQjbjRQfyV5InZ+LC5neXA1c2xgBHFyfHZ3Lnx4bmMdEyYrDwMBJxt1ej0sGSsOHRB8FgJ3Cm4+KyIxJSUsOGc7dipu"
    ]
  },
  {
    "id": "entertainment-sonysab",
    "name": "Sony SAB",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-sab.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhc6LT0TK2U3K25dN3AlP3ouJHomYiRlMGc="
    ]
  },
  {
    "id": "entertainment-southvision",
    "name": "South Vision",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/south-vision-c39b6b63a7878132e257.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eUIoNDovNTsnJzMhZj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "entertainment-spondon",
    "name": "Spondon",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/spondon.png",
    "s": [
      "LzU6NzByZmMyOSQidWp4RSYvKSg3PmclMWNxYQs6F30/cx0XDAYNAxFjIDghOi4fKnI7fw==",
      "LzU6NzByZmMpKyU/MzolQiYoYCYoKSQtNjYsMmsxM0VoMiloNXlmIT4/PTM3cGAAdiV5fiF5eC5oeyxkI2phAH5yeiEncHkvPn19Z3ZrYwJwdnwmIH9meDl9ejVwOjUcIiB6Im58KH1uYSgzJzp7UndyeHJ3LCgqay4teSwxMlQ/byN0NnA=",
      "LzU6NzByZmM2Ii0/JDEzRjRsNzIzOD06cTouNSExeF8iNWExJCQgOjphOj1oZmQHfnV9aComLSknYiRlMGc="
    ]
  },
  {
    "id": "entertainment-sristitv",
    "name": "Sristi TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sristi-tv-772e078ab196764d315f.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGosJFg0NSczNWcgIjspMXgobCMJ"
    ]
  },
  {
    "id": "entertainment-starbharat",
    "name": "Star Bharat",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/star-bharat.png",
    "s": [
      "LzU6NzByZmMtLT54IjYiWTIjOzQmOiojMTgsODFxNV4qbi8qIjIsNTA5OyUgMzAeJiUvNzchPylyPz0kID47QmgzKyEwZyEpPig6eSg+P19oMjo1JikkP3ArK3kcKiZBExdhEjc7KDodJCgkJCt4XHQ0dg=="
    ]
  },
  {
    "id": "entertainment-starmaa",
    "name": "Star Maa",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/star-maa.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10NDcpOyE+LXh4NjI/XWgiJjItIyUlLDgWNHdpZAl3cX5pLns8dA=="
    ]
  },
  {
    "id": "entertainment-starplus",
    "name": "Star Plus",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/repaired-star-plus-166000bdde.png",
    "s": [
      "LzU6NzByZmM7fTs1fWk4RjAidyEiL2cvMyM8MiMtOV8zbyAiN2d7em97e2VqLCJQNTEiMjA9IhNteXlmajw+RCkqPWkuezx0"
    ]
  },
  {
    "id": "entertainment-starpravah",
    "name": "Star Pravah",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/star-pravah.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10NDcpOzwtLT83LXElXC4tYSQrPScnMyU6Iho9Zwh1eX53c2Ykfyp0"
    ]
  },
  {
    "id": "entertainment-starvijay",
    "name": "Star Vijay",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/star-vijay-576p.png",
    "s": [
      "LzU6NzByZmM7LXFgKG4lQDcsfShzZiogMDktMDcwOEVpLyszbHpxfGh+eWR2cCVcLi10NDcpOzo2JigvMDR4QiooImgzJCg1MyU6ImsyZUR/"
    ]
  },
  {
    "id": "entertainment-studioyuva",
    "name": "Studio Yuva",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/studio-yuva.png",
    "s": [
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspch0TFgwAAwYZHxdqNjhVIjlgKnA9cQ=="
    ]
  },
  {
    "id": "entertainment-suriyatv",
    "name": "Suriya TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/suriya-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGosI0M+IDoxNykkJTNjIDghOi4fKnI7fw=="
    ]
  },
  {
    "id": "entertainment-suriyantv",
    "name": "Suriyan TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/suriyan-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGosI0MuOC8pNz49LTIlJXksMTJUP28jdDZw",
      "LzU6NzByZmM3IDo6LCkzHygtJyMqLyA4PiBnPytwJUQ1KDcmLTw/Yyw5Oz88PjhFMW4nKSctMWIyfzxu"
    ]
  },
  {
    "id": "entertainment-swastikstories",
    "name": "Swastik Stories",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/swastik-stories-1080p.png",
    "s": [
      "LzU6NzByZmM+IS5ncW5kA2ogIyByfHh+bS94eyQyMUErNX5/cH1nPDMtMDkwK3hfKDZ9aSIlKCs2Yj0gai86UD4uOzNsKSQrbnh4ZHdwN1wgcHp2cXoqfXAtJDE1MyIBf3J7aCIlLjwzOHludmp4XHQ0dg=="
    ]
  },
  {
    "id": "entertainment-tamilvisiontv",
    "name": "TamilVision-TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tamilvision-tv-1080p.png",
    "s": [
      "LzU6NzByZmMzJT8zazw7Q3V1YCEuZx0aFmMBEmo8PkQpKj1pLns8dA=="
    ]
  },
  {
    "id": "entertainment-tarangtv",
    "name": "Tarang TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tarang-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zMSl4RSYzLykkOCU5LGIgOGorN0MmLykzNWUmPjYrIDhqMz9HIm4+KyIxJSUsOGc7dipu"
    ]
  },
  {
    "id": "entertainment-teluguone",
    "name": "Telugu One",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/telugu-one.png",
    "s": [
      "LzU6NzByZmMrKSUjIio5XyJsNzIzOD06cTouNSExeF8iNWExcmd5fWYuLG8gbDABcyV/IiJ9fHtneHplfT1jUnQkdn5seHh1PSlwM3FrYQVzcHshIH55KWZ/fWN8OmdUf3F2aDctJTk4OSY4IABkBHdxJWkuezx0",
      "LzU6NzByZmMpKyU/MzolQiYoYCYoKSQtNjYsMmsxM0VoMiloNXlmIT4/PTM3cGAAdiV5fiF5eC5oeyxkI2phAH5yeiEncHkvPn19Z3ZrYwJwdnwmIH9meDooKGcjazccJHErIm58e3tsYSgyIzp7AHAgKCR2eXB7aCoqeTUzN0grKD0zbSV6OWc="
    ]
  },
  {
    "id": "entertainment-utsavplus",
    "name": "Utsav Plus",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/utsav-plus-1064f9a62af67a9e2e5e.png",
    "s": [
      "LzU6NzByZmMtLT54IjYiWTIjOzQmOiojMTgsODFxNV4qbi8qIjIsNTA5OyUgMzAeJiUvNzchPylyPz0kID47QmgzKyEwZyEpPig6eSg+P19oMjo1JikkP3ArK3kcKiZBExdhEjc7KDoPIDwlazJlRH8="
    ]
  },
  {
    "id": "entertainment-utvpalakkad",
    "name": "UTV Palakkad",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/utv-palakkad.png",
    "s": [
      "LzU6NzByZmM6IX0nL2k4VCM4OCBuICU/ciAgICBxIVwpIiopbSYsOHAgICAgKjhYM252fiF5LHVudSwzIW9iVHJ4fX9wKy90bXwtYHFrNQN3JGA0JzhmPDMtMDosLCIfKnI7fw==",
      "LzU6NzByZmM6IX0nL2k4VCM4OCBuICU/ciAgICBxIVwpIiopbSYsOHA5PSBqPjQDIyR/dnZ7eHQ+KX1mJzsyBXR1K3Z6eyh+OX4sYSNxJVU3bj4rIjElJSw4Zzt2Km4="
    ]
  },
  {
    "id": "entertainment-vaanaviltv",
    "name": "Vaanavil TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vaanavil-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspchgGAgYIGhYAHQBqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmNpInovKi8zBSN4ISxuICU/ciAgICBxY1IiLzo0ICwnYjwjJHkzPjdfJjcnK2wcH2IsODszJDJ5QSsgNysqOz1iMn88bg=="
    ]
  },
  {
    "id": "entertainment-vanithatv",
    "name": "Vanitha TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vanitha-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspchgGDQEdBB5jIDghOi4fKnI7fw==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQJ+cmEqIjs9KS1iJGUwZw=="
    ]
  },
  {
    "id": "entertainment-vasanthtv",
    "name": "Vasanth TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vasanth-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdRgGEAkHGBcYH3ksMTJUP28jdDZw",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH57bmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-vendhartv",
    "name": "Vendhar TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vendhar-tv.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdRgCDQwBDQ0YH3ksMTJUP28jdDZw",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1dn9oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH57ZWoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "entertainment-viimedia",
    "name": "Vii MEDIA",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vii-media-f846eef4fa28daa1283a.png",
    "s": [
      "LzU6NzByZmMpJSA7IDs/UGkgJSYuKSA2OihnOCAreUcuKCMiJyEoYzItOiIgLXhcdDR2"
    ]
  },
  {
    "id": "entertainment-wayanadvision",
    "name": "Wayanad Vision",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wayanad-vision-e34be4ac26de16c0b4a7.png",
    "s": [
      "LzU6NzByZmMwIiU/Kzp4RiY4LykiLD8lLCUmOGs2OB4vLT1oNCkwLTEtLSAsLD9eKW8jdDZw"
    ]
  },
  {
    "id": "entertainment-wayanadvisionplus",
    "name": "Wayanad Vision Plus",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wayanad-vision-plus-82bd345c3914db6ab3e2.png",
    "s": [
      "LzU6NzByZmMwIiU/Kzp4RiY4LykiLD8lLCUmOGs2OB4vLT1oMDw7KT4hIDgibnhcdDR2"
    ]
  },
  {
    "id": "entertainment-zeeanmol",
    "name": "Zee Anmol",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zee-anmol.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoOysiHCknITAgFj59KycFKyx8NTV+PjZuPGc7dipu"
    ]
  },
  {
    "id": "entertainment-zeekannada",
    "name": "Zee Kannada",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zee-kannada.png",
    "s": [
      "LzU6NzByZmMmOTkmKzY7QyIyIzIuZignPiEoPz86Mh8pJDpocXB5e218e2VqLDtYK3s0IiYjKCIxLS03LTt4QiooImgzJCg1MyU6ImsyZUR/fiYjLTw6cSw4dGdybGMJfnl4f3o2LDQvcXhudmpuCH93dn89KSogYmY3Pig+NQwhdCgicXx+fmsqLGZwa24AInJ2c3IucCk9eSg0fTowVSIkfiZwLC10bHp9YyQ6b1UkJ3pydHh6Kmp+fDQkPWFT"
    ]
  },
  {
    "id": "entertainment-zeemarathi",
    "name": "Zee Marathi",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zee-marathi.png",
    "s": [
      "LzU6NzByZmMtLT54IjYiWTIjOzQmOiojMTgsODFxNV4qbi8qIjIsNTA5OyUgMzAeJiUvNzchPylyPz0kID47QmgzKyEwZyEpPig6eSg+P19oMjo1JikkP3AlJ3kcKiZBExdhHSYtBC0tLT0+LBcSHypyO38="
    ]
  },
  {
    "id": "entertainment-zeetv",
    "name": "Zee TV",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/repaired-zee-tv-b659c984ad.png",
    "s": [
      "LzU6NzByZmM7eH4yIT1vCGk2OzUvZiojMmMkNzYrM0NoJ31xJ3p8KWgpfGQjbjRQfyV5InZ+LC5neXA1c2xgBHFyfHZ3Lnx4bmMcZAMrNQIRNBQ+ciMTGmYtEwETCgBaLwQYEjcAExQVOBABcGoOAS8MGzBsOCUtJiAgJTFxOwIyeQ=="
    ]
  },
  {
    "id": "entertainment-zingabad",
    "name": "Zingabad",
    "category": "entertainment",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zingabad-d05910f0bb.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGolP18gICwmJ2cgIjspMXgobCMJ"
    ]
  },
  {
    "id": "music-7smusic",
    "name": "7S Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/7s-music.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHt+Z2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1dHloLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2FwEAU8PzYvZj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "music-7xpunjabi",
    "name": "7X Punjabi",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/7x-punjabi.png",
    "s": [
      "LzU6NzByZmNoNDo+NzozQi84LyptKSItMi0gLCA7eF8iNWFwGxg8IjUtKz9qNjhVIjlgKnA9cQ=="
    ]
  },
  {
    "id": "music-9xm",
    "name": "9XM",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/9xm.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmbx0SeX4VCAkODWcgIjspMXgobCMJ",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH18Y2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM8L2RhdWlnCXQwKyh2fSw2cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoaGYHdnl9NiYnfHk6NmYSDAYVHhcMHQtscRFjZhQEIzY2NW4OD2F+GwU8PzYvFh8LcTsCMnk="
    ]
  },
  {
    "id": "music-aaryaatv",
    "name": "Aaryaa TV",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/aaryaa-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGo+JEgmNTgzIiUgIHAlJzIgJ3hcdDR2"
    ]
  },
  {
    "id": "music-b4umusic",
    "name": "B4U Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/b4u-music.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoI3oyHCU8PzYvZzt2Km4=",
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmFHEKG2QUCA1oDBoACxYCZj8rOzNJaSx9Mns=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQV2dGEqIjs9KS1iJGUwZw=="
    ]
  },
  {
    "id": "music-balleballe",
    "name": "Balle Balle",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/balle-balle.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQwGDwQMDh4ABRNqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQh/dmEqIjs9KS1iJGUwZw==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH9/Y2oyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "music-balleballe-2",
    "name": "Balle Balle",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/balle-balle.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQwGDwQMDh4ABRNqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQh/dmEqIjs9KS1iJGUwZw==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH9/Y2oyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "music-booglebollywood",
    "name": "Boogle Bollywood",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/boogle-bollywood.png",
    "s": [
      "LzU6NzByZmMmOTkmKzY7QyIyOjUmKSQhKiFnNy4+O1AuOysjbSYsOHB9cWd3bWIeNCwnK3kqJis4ICw0KjM6SDAuISNtOyQlM2M5OiQmOlg0NWAqcD1xczcoJyI2YiVFenB5dHZwcHRpdHAoICcmDHZ5fXJ7cXF6Z3Q3NyYzaxs5KSMmIHUveTkpe2JybWJXInF7c3t5LH9neHgwfDo0BCYjdiIlLCwpby16MiFnZQdzdC8ieiwqKmt5fmZ2OWMDciMvJXQq"
    ]
  },
  {
    "id": "music-ctv",
    "name": "CTV",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ctv-india-962e9951b95522be8f59.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGo8IkdoKCAjJjBnIWw5cQ=="
    ]
  },
  {
    "id": "music-deewana",
    "name": "Deewana",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/deewana-hd.png",
    "s": [
      "LzU6NzByZmNudHp4IjY3RTEiKiltKyYhcCsgNzEpJl0mOCEyN39mKzYtPSBobWYIcnh8aComLSknYiRlMGc="
    ]
  },
  {
    "id": "music-dhooltv",
    "name": "Dhool TV",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dhool-tv.png",
    "s": [
      "LzU6NzByZmM7fSQlIDU6XjBwOnQvfGcvMyM8MiMtOV8zbyAiN2cvOD5jOiMnNzdDMyg6MWw4JS0mICAlMXE7AjJ5"
    ]
  },
  {
    "id": "music-ds9music",
    "name": "DS9 Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ds9-music-7a720128718520a08fe3.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EDMHEkOSwlKnksMTJUP28jdDZw"
    ]
  },
  {
    "id": "music-ekamramusiq",
    "name": "Ekamra Musiq",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ekamra-musiq.png",
    "s": [
      "LzU6NzByZmMzJT8zazo9UCozLyg3PGcvMCFmOzAsP0BoLDs0KjlmJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "music-epicmusic",
    "name": "Epic Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/epic-music.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmExUWFXwSEgcEbAcbBRgFB3ksMTJUP28jdDZw",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHh/b2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQsXCgsEGQwFCnksMTJUP28jdDZw"
    ]
  },
  {
    "id": "music-etvmusic",
    "name": "ETV Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/etv-music.png",
    "s": [
      "LzU6NzByZmM7JTBlMy5nWDUyeXEiZiogMDktMDcwOEVpLyszbH9xKWZ+fWIkaWIAd3UrIXdwcHRofnlhJjo3ASQnfHchZyAiOykxeChsIwk=",
      "LzU6NzByZmM7fzhlLzcsVS8sPT93cGcvMyM8MiMtOV8zbyAiN2d+dDp1e2JxPmAFdnF6IiV8cXVne3tmcjwzUHciKHVzKmYlMSgsLmsyZUR/",
      "LzU6NzByZmM8L2QlPzYgXyoyejUvKSF6cS0iNyg+P0siJWApJjxmGwgOAHkEMjdWLm4LExUXBDksJSoJDBF5QSsgNysqOz1iMn88bg=="
    ]
  },
  {
    "id": "music-hindihits",
    "name": "Hindi Hits",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hindi-hits.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4PCAADCgAAGAxjGhcIFgJwCBMHAAoGZiUxKCwuazJlRH8="
    ]
  },
  {
    "id": "music-insync",
    "name": "Insync",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/insync.png",
    "s": [
      "LzU6NzByZmM7fSQlIDU6XjBwOnQvfGcvMyM8MiMtOV8zbyAiN2cvOD5jIDg2JjhSaDEiJjokID8rYiRlMGc=",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdQcJEBEHD3AlJzIgJ3hcdDR2",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH1/ZmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "music-isaiaruvi",
    "name": "Isai Aruvi",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/isai-aruvi.png",
    "s": [
      "LzU6NzByZmMsKS47IDEiHz40PjcgLCdiMSk9eXRrZgd1c2EuMCkgLS05Pz9qLzpQPi0nNDdmJH8qdA=="
    ]
  },
  {
    "id": "music-kadak",
    "name": "Kadak",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/b4u-kadak.png",
    "s": [
      "LzU6NzByZmMxfXElPDEyWCQgOi4sJmctNC0kNywlM1VpLyszbCo5J3I4P3kOPjJQLB4AEHJwFgEQDmY5MCsmRDNxf2guKTo4Oj5nO3Yqbg=="
    ]
  },
  {
    "id": "music-kcmusic",
    "name": "KC MUSIC",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kc-music.png",
    "s": [
      "LzU6NzByZmMtOCQmaz07XS43K2ktLT1jPSE6eS48O0Q0KC1oKiYtKSdiJGUwZw=="
    ]
  },
  {
    "id": "music-mastiii",
    "name": "Mastiii",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mastiii.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EKIjs9JRI5Oj8mcD9fIyQ2aS57PHQ="
    ]
  },
  {
    "id": "music-mhone",
    "name": "MH One",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mh-one.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4KCQEJBmcaDRIFHRcKDR92Dg9hLi0sLDRxIXojfQ==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH98ZWoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "music-mhonedilse",
    "name": "MH One Dil Se",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mh-one-dil-se.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmGw0QGHQDCAIUBmcGHhYLABhqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspcgMPDAYMCBYAGhNqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH98Z2oyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "music-mhonemusic",
    "name": "MH One Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mh-1-music.png",
    "s": [
      "LzU6NzByZmMzJT8zNiskVCYsYC0wPyJiMCIlPys6eUErIDcrKjs9ODo/PXkpNiBUaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "music-mntvmusic",
    "name": "MNTV Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mntv-music.png",
    "s": [
      "LzU6NzByZmMyIj0gazM/RyIjIT9tKyZiNiJmOzAsP1IvLT1oLyE/KXEheiN9"
    ]
  },
  {
    "id": "music-musicindia",
    "name": "Music India",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/music-india.png",
    "s": [
      "LzU6NzByZmMsODszJDIlHzMgICAsPD9iNiJmGxAMH3IODwoOAmcGHhYLABhqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQN1d2EqIjs9KS1iJGUwZw==",
      "LzU6NzByZmMyOSQidWp4RSYvKSg3PmclMWNxYQs6F30/cwMSEAEKBREIABdqNjhVIjlgKnA9cQ=="
    ]
  },
  {
    "id": "music-newstar",
    "name": "NewStar",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/newstar-ec10b457446e3fc0887d.png",
    "s": [
      "LzU6NzByZmMzJT8zayw9SDQ1PCIiJWclMWMlPzM6eV8iNj00Nyk7fmZ+fXksMTJUP28jdDZw"
    ]
  },
  {
    "id": "music-nhbollyraga",
    "name": "NH BollyRaga",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nh-bollyraga.png",
    "s": [
      "LzU6NzByZmM8L2QjNWY8B3N4NnM3IDsmcS0iNyg+P0siJWApJjxmOm5jJDcrNjBUNDVhdHR6ey9pfChudGo1AH54Kn4geCwqbHoqYydoZVUmd3YmdXorfGYoeHkmPHtEN3gkcXdxMXgrJDs8ajlvAnIkK3B2ZSsqbi5kYic5YBwmcn4kbnkvfGZ6KGZ1Z2VScm5+aS57PHQ=",
      "LzU6NzByZmM8L2QjNWY8B3N4NnM3IDsmcS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoKiYILXd6fjt8PSQtJmYFBwobHhU0ICkXHmYOMCAlLxc+MVAYCABoASclICYeKDEkAB9/aSx9Mns="
    ]
  },
  {
    "id": "music-olitv",
    "name": "Oli TV",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/oli-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zazA6WCMoKS43KSViNiJmOSk2IkdoLiIuNz5mJTEoLC5rMmVEfw==",
      "LzU6NzByZmM3IDo6LCkzHygtJyMqLyA4PiBnPytwOV0uNThoLCQgOCljIDghOi4fKnI7fw=="
    ]
  },
  {
    "id": "music-onepaschima",
    "name": "One Paschima",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/one-paschima.png",
    "s": [
      "LzU6NzByZmMzJT8zazo9UCozLyg3PGcvMCFmOSs6JlA0IiYuLilmIzEpOTc2PD5YKiBhLi0sLDRxIXojfQ=="
    ]
  },
  {
    "id": "music-onlymusic",
    "name": "Only Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/only-music.png",
    "s": [
      "LzU6NzByZmMzJT8zNiskVCYsYDItJCAhNjgsMiY7OB8kLiNoLCYlNTI5Oj8mcD9fIyQ2aS57PHQ="
    ]
  },
  {
    "id": "music-pepperstv",
    "name": "Peppers TV",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/peppers-tv.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB0eX1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "music-ptcchakde",
    "name": "PTC Chakde",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ptc-chakde.png",
    "s": [
      "LzU6NzByZmMyOSQidWl4RSYvKSg3PmclMWM4DzwdblcfFx4TAAsBDRQIDHksMTJUP28jdDZw",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQVzeGEqIjs9KS1iJGUwZw=="
    ]
  },
  {
    "id": "music-ptcmusic",
    "name": "PTC Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ptc-music.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR4TAAUcHxYPZj8rOzNJaSx9Mns=",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH1xZ2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQBycX9oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "music-ptcpunjabicanada",
    "name": "PTC Punjabi Canada",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ptc-punjabi.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGovIlIkICAmJylmJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "music-publicmusic",
    "name": "Public Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/public-music.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR4SAQQADxIZGh8GcD9fIyQ2aS57PHQ=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQVzcGEqIjs9KS1iJGUwZw==",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH59ZmoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "music-punjabihits",
    "name": "Punjabi Hits",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/punjabi-hits.png",
    "s": [
      "LzU6NzByZmMzKS4/MS8kXmkiIWkqJmY8KiIjNyc2PlgzMmE3NiYjLT0lIT8xLHlYKSUrP20lejln",
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGovI18tICwuKyE9P3AlJzIgJ3hcdDR2",
      "LzU6NzByZmMzJT8/Kzg/XyMoLyg3PCUlKSlnNy4+O1AuOysjbSYsOHA8PDgvPjRYLyg6NGwhJyg6NGc7dipu"
    ]
  },
  {
    "id": "music-punjabimusic",
    "name": "Punjabi Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/punjabi-music-43b14c7be7.png",
    "s": [
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4XFAANAgoAAQofABUNG3liBgwHEwIHGwUYBQd5LDEyVD9vI3Q2cA=="
    ]
  },
  {
    "id": "music-rajmusixkannada",
    "name": "Raj Musix Kannada",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/raj-musix-kannada.png",
    "s": [
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspchwGCQUcHxYUAhcLGxceLi8qIjtmJH8qdA==",
      "LzU6NzByZmMsLSQ/MT45Qy4mJyltPCgiOCM9IGs2OB4VAAQKFhsAFBQNBxIEcAVwCggaBgwaAAsWAmY/KzszSWksfTJ7"
    ]
  },
  {
    "id": "music-rajmusixmalayalam",
    "name": "Raj Musix Malayalam",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/raj-musix-malayalam-64c7d5ce.png",
    "s": [
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdRwGCQUcHxYUBBcJHg9wCwADaComLSknYiRlMGc=",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3dn1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "music-rajmusixtamil",
    "name": "Raj Musix Tamil",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/raj-musix-tamil.png",
    "s": [
      "LzU6NzByZmMzJT8zNiskVCYsYDUiIj06cTg/eS0zJV0uNytoAiwkJTFjOS51Z2QFdnF2cGwkIDo6Yxs3LwAbRDQoNmguKTo4Oj4WZ2syZUR/"
    ]
  },
  {
    "id": "music-rajmusixtelugu",
    "name": "Raj Musix Telugu",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/raj-musix-telugu-720p-e8fd0fb178.png",
    "s": [
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1cH1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "music-ranacablemusic",
    "name": "Rana Cable Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rana-cable-music-ef4719d0754ad86d9b95.png",
    "s": [
      "LzU6NzByZmMtLSc3Jj40XSJvKjIgIy0iLGImJCJwBFApIA0mISQsASo/IDVqNjhVIjlgKnA9cQ=="
    ]
  },
  {
    "id": "music-sagamusic",
    "name": "Saga Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/saga-music.png",
    "s": [
      "LzU6NzByZmM+IS5mdGtnA2o5JyYsJSAtLCUoezY+MVAqND0uIGUxJT4jJD9oN2MFPiRgJi4pLiVxOD95NTM3SCsoPTNsKSQrb319Z3dyLlgmLiMuIjsgLXI/KDEkMiNCLiJjPyopJiE2Yzk6JCY6WDQ1YCpwPXE="
    ]
  },
  {
    "id": "music-sagamusicharyanvi",
    "name": "Saga Music Haryanvi",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/saga-music-haryanvi.png",
    "s": [
      "LzU6NzByZmM+IS5mdGtnA2o5JyYsJSAtLCUoezY+MVAqND0uICAoPiYtJyAsci5YJi4jLm54P39rJmc3KD4xWGk1OGgzJCg1MyU6Imo+O1Z3cHp2cWUxJT4jJD8kLD9QajIvICIlPD82LyE3NyY3XzEoYz8qKSYhNmM5OiQmOlg0NWAqcD1x"
    ]
  },
  {
    "id": "music-sanaplus",
    "name": "Sana Plus",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sana-plus.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGosN18mMSIyMGcgIjspMXgobCMJ",
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EUIiYoHDM5Oh4BcD9fIyQ2aS57PHQ=",
      "LzU6NzByZmM4LSU3PSY5RTNvIi41LWYkMz9mJSQxN0ErND1pLns8dA=="
    ]
  },
  {
    "id": "music-sangeetbhojpuri",
    "name": "Sangeet Bhojpuri",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sangeet-bhojpuri.png",
    "s": [
      "LzU6NzByZmMyOSQidW54RSYvKSg3PmclMWMGYyQobmspch0GDQ8MCQsOARkPDwNjDm4nKSctMWIyfzxu",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH99b2oyN0IzJDxpLns8dA==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1eH1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "music-sangeetmarathi",
    "name": "Sangeet Marathi",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sangeet-marathi.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHt4ZGoyN0IzJDxpLns8dA==",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB1c3doLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "music-sgcnmusic",
    "name": "SGCN Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sgcn-music.png",
    "s": [
      "LzU6NzByZmM6OCEzNyw5VzM2LzUmOyYgKjggOStxNV4qbiIuNS1mPzgvJzswLD9SaCggIyYwZyFsOXE="
    ]
  },
  {
    "id": "music-songdewtv",
    "name": "Songdew TV",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/songdew-tv.png",
    "s": [
      "LzU6NzByZmMmOTkmKzY7QyIyOjUmKSQhKiFnNy4+O1AuOysjbSYsOHB9cWd3bWIeNCwnK3k7JiI4KCwhMSl4QiooImgzJCg1MyU6ImsyZUR/fiYjLTw6cSw4dGdybGMJfnl4f3o2LDQvcXhudmpuCH93dn89KSogYmY3Pig+NQwhdCgicXx+fmsqLGZwa24AInJ2c3IucCk9eSg0fTowVSIkfiZwLC10bHp9YyQ6b1UkJ3pydHh6Kmp+fDQkPWFT"
    ]
  },
  {
    "id": "music-sunmusic",
    "name": "Sun Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sun-music.png",
    "s": [
      "LzU6NzByZmM3IDp4Nio4XDIyJyRtJCA6OmMhOjZwJUU1JC8qbSV6OWc="
    ]
  },
  {
    "id": "music-tabbarhits",
    "name": "Tabbar Hits",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tabbar-hits.png",
    "s": [
      "LzU6NzByZmMsKTsgIC14RS8kIiIkIT08LSNnPytwIlAlIy81KyE9P3A4KDQnPiRZLjU9aComLSknYiRlMGc=",
      "LzU6NzByZmMzJT8/Kzg/XyMoLyg3PCUlKSlnNy4+O1AuOysjbSYsOHA4KDQnPiRZLjU9aComLSknYiRlMGc=",
      "LzU6NzByZmMpKyU/MzolQiYoYCYoKSQtNjYsMmsxM0VoMiloNXlmIT4/PTM3cGAAdiV5fiF5eC5oeyxkI2phAH5yeiEncHkvPn19Z3ZrYwJwdnwmIH9mKW59K2Z2bm8ccnMrf258eHVvYSg0dWx7An5yfyQgfnEpPi9weSwxMlQ/byN0NnA="
    ]
  },
  {
    "id": "music-tarangmusic",
    "name": "Tarang Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tarang-music.png",
    "s": [
      "LzU6NzByZmMzJT8zMSl4RSYzLykkOCU5LGIgOGorN0MmLykqNjsgL3IjOz8iNjgeKyg4Imw4JS0mICAlMXE7AjJ5"
    ]
  },
  {
    "id": "music-totalmusic2000s",
    "name": "Totalmusic 2000s",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/totalmusic-2000s-88a31d48db.png",
    "s": [
      "LzU6NzByZmM8KCd4IjM5UyYtYCIvLSI4PiEsMiw+eFIoLGErKj4sYzx7LDI2cAJeMyAiKjY7IC8AfHklagwXbgsIGAIcICU/ACknNWoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "music-ultimatetv",
    "name": "Ultimate TV",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ultimate-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XjM1Ii41LWcvMGIgOGoqIkczICMuL2cgIjspMXgobCMJ",
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EyNz5mJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "music-wahpunjabi",
    "name": "Wah Punjabi",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wah-punjabi.png",
    "s": [
      "LzU6NzByZmMmOTkmKzY7QyIyOjUmKSQhKiFnNy4+O1AuOysjbSYsOHB9cWd3bWIeNCwnK3k/KCQvOSc8JD0/HzQsJytsOCUtJiAgJTFxOwIyeXEvJyY9P2I/PWt0aGUEf3h2cXtxNyknPHRnfWxjCX55eH97NigvM3FjKC0yN1J6J3shJnp9e214LzN1amIJdiR9f3d5L3U6Lnw3J2czVyMkK3ciey0oZ39/YnA+MwgjIihzdn95fzl5e2MnPjQGJQ=="
    ]
  },
  {
    "id": "music-yrfmusic",
    "name": "YRF Music",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/yrf-music.png",
    "s": [
      "LzU6NzByZmMpJS03JHE9UCUtKygtLWcvMCFmPikseV0uNytocXl4fW19cXkcLTB8MjInJGx5ZyFsOXE=",
      "LzU6NzByZmM+IS5mdGtnA2o5JyYsJSAtLCUoezwtMFwyMickbjAgLTAhIHt0LTtadW8vKiIvIGIrOmYmKT4vXS4yOmgiJS58bnh4ZGgnP1AoLCcmMCEoYSY+LzswLD9SajknJiwlIGMvICgvKTYlRWksfTJ7",
      "LzU6NzByZmM8KCd7MChkHDczISNtPDo6bWIoOyQ4Px8zN2ErKiYsLS1jKDsib2cFdnNjPyopJiE2LTo/JHIvQyEsOzQqK2Q0Ni0mOyxwJl0mOCIuMDxnIWw5cQ=="
    ]
  },
  {
    "id": "music-zing",
    "name": "Zing",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zing.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoOycpJBc7fig8cTszaz1Adjg6cS5mJH8qdA=="
    ]
  },
  {
    "id": "music-zoom",
    "name": "Zoom",
    "category": "music",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zoom-tv.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2EdLCckYzYiLTM9cTsCMnk=",
      "LzU6NzByZmM7fiwlIzRnQSV4LSMsKmcvMyM8MiMtOV8zbyAiN2cqJCoiIjosLCJudm8jdDZw",
      "LzU6NzByZmM7fiwlIzRnQSV4LSMsKmcvMyM8MiMtOV8zbyAiN2ckLSw4LCRrMmVEfw=="
    ]
  },
  {
    "id": "international-24hourfreemovies",
    "name": "24 Hour Free Movies",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/24-hour-free-movies-720p-2a4fdea7cd.png",
    "s": [
      "LzU6NzByZmM7fSNkMGhnBT8qdn57JmcvMyM8MiMtOV8zbyAiN2c6LzcpLSMpOiQeNCImIic9JSkSLToiIC15AHN0YCpwPXE="
    ]
  },
  {
    "id": "international-360tunebox",
    "name": "360TuneBox",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/360tunebox-1080p-c81dfec860.png",
    "s": [
      "LzU6NzByZmM7LTo+dnE3XzMoJWkwI2YgNjoseTE6JUUYcnh3HDw8IjouJi4aMjNVLjQjGCI8ImMvICgvKTYlRWksfTJ7"
    ]
  },
  {
    "id": "international-4kurd",
    "name": "4 Kurd",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/4kurd-fc0383f503.png",
    "s": [
      "LzU6NzByZmNrJzw+KSx4QSIzPS4iJihiMyU/M2o3OkJoMjo1JikkYjJ/PG4="
    ]
  },
  {
    "id": "international-4music",
    "name": "4 Music",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/4-music.png",
    "s": [
      "LzU6NzByZmMyOTo/Jjc6QmkxKzUwISgiPmIlPzM6eVkrMmE0NzosLTJiJGUwZw==",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDtENCgtJSImLiA+fnlkcHElRTUkLypsOCUtJiAgJTFxOwIyeQ=="
    ]
  },
  {
    "id": "international-actionhollywoodmovies",
    "name": "Action Hollywood Movies",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/action-hollywood-movies.png",
    "s": [
      "LzU6NzByZmM+IS5mdG9hB2otJyArPCclMSsgODE6JF9qIC0zKicnJDAgJS8yMDlVajIvKjA9JysxNmRudy0kSGkgIyYkIWc4KWM5OiQmOlg0NWEmLi95fW97f3spNjFZMy8nKSQhJzg6Pid7JDwiWCgvJigvJDA7MCMtezY+O0IyLykpOWc5ID41JT82K3hcdDR2",
      "LzU6NzByZmM8KCd7JC8lVHZsPjUsLGc4LDp7eCQyN1YubzoxbCQgIjotO3kkMjEBdnF5cW4kICs3OCc/Kzg/XzMkPCluKSo4NiMnPiozOkgwLiEjbjsoISw5JzErJXlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "international-afrafilm",
    "name": "Afra Film",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/afra-film-b18a7be433.png",
    "s": [
      "LzU6NzByZmM+Kjs3Izc6Qmk2IDRtJCA6OmMhOjZwJUU1JC8qbSV6OWc="
    ]
  },
  {
    "id": "international-afrobeats",
    "name": "Afrobeats",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/afrobeats.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4VCQgLCsmZj06cC0vJCo9M1AzMmEuLSwsNHEheiN9"
    ]
  },
  {
    "id": "international-aljazeera",
    "name": "Al Jazeera",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/al-jazeera.png",
    "s": [
      "LzU6NzByZmM1eicwMDgjWiQtYCAzKy0icSIsImorP10iHnloLik6ODo+Zzt2Km4=",
      "LzU6NzByZmMzJT8zaDc6QmogPjcwZSgmOmEvN2s4M0UmK2ApJjxmDRUJZj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "international-amcpresents",
    "name": "AMC Presents",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/amc-presents.png",
    "s": [
      "LzU6NzByZmNqKCwwdmw1BnQnfn93LXh9Pn1wNSRoYQd+dipxIXx4f3EhLDIsPiJQLi0hNW09OmE6LToiaG54UCogNCgtKT4/cS8mO2opZx4qID0zJjpmeGsqfmUnPmJVd3IrfnV4fig8KHA0ID0yUiV5en53LHF6Znp9MHQ7bh4XLSs/HAkEDw8+LCUgMSJCaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "international-amcthrillers",
    "name": "AMC Thrillers",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/amc-triller.png",
    "s": [
      "LzU6NzByZmNrf38wcGZjBn51fXF3f3opZ31/bndnYlImInsjdHp8KnEhLDIsPiJQLi0hNW09OmE6LToiaG54UCogNCgtKT4/cS8mO2opZx4qID0zJjpmeGsqfmUnPmJVd3IrfnV4fig8KHA0ID0yUiV5en53LHF6Znp9MHQ7bh4XLSs/HBo8PzcOMBcIHHlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "international-artflixmovieclassics",
    "name": "Artflix Movie Classics",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/artflix-movie-classics-720p-1888c5698d.png",
    "s": [
      "LzU6NzByZmM+ISYxKjEzRTAuPD9uKTs4OSAgLmhue18rbz0mLjs8IjhiPiM3M3hFMW4+KyIxJSUsOGc7dipu"
    ]
  },
  {
    "id": "international-atomictv",
    "name": "Atomic TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/atomic-tv-360p.png",
    "s": [
      "LzU6NzByZmM+OCY7LDx4QjMzKyYuJiw4cT4meSQrOVwuIjoxbSV6OWc="
    ]
  },
  {
    "id": "international-avangtv",
    "name": "Avang TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/avang-tv-17ceaac657.png",
    "s": [
      "LzU6NzByZmM3IDp4JCk3XyBvIi41LWYkMz9mJTEtM1AqbyN0NnA="
    ]
  },
  {
    "id": "international-bestactiontv",
    "name": "Best Action TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/best-action-tv-3ed202dc.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwb1BzIHtzcnpkLz51cHtxZzICanh+dnBlLX1nfXg0fGo0CCNzYSoiJiAqOj89eChsIwk="
    ]
  },
  {
    "id": "international-bestthrillertv",
    "name": "Best Thriller TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/best-thriller-tv-47df1c4bac665b41849e.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmJjExJBw+ND43Nz5mODY4JTNoHRNiEx4aDxEBBQAaHhYPEA8GZRFuOHZsJSg/Kyk7eXNuZ1VweCx2cip+ezp+L2Nybm8Ccycqf3MrKH1rfXpicGxhBnUgLXBsKyx9aXQobnByNQkjdWNzcix/YT55cGFoPDUJISV5JSIsLShmYyQ3KzYwVDQ1YCpwPXE="
    ]
  },
  {
    "id": "international-bizcinema",
    "name": "BIZ Cinema",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/biz-cinema-1080p.png",
    "s": [
      "LzU6NzByZmMsODszJDJuHyQoICIxKSQtcTkzeXRtZwJoNTwmICM6YSl9KGdqMjlfKG8jdDZw"
    ]
  },
  {
    "id": "international-californiamusicchannel",
    "name": "California Music Channel",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/california-music-channel.png",
    "s": [
      "LzU6NzByZmM8ISp7JjI1RTFsLS4tLT8pLT8seCQyN1YubzoxbDglLSYgICUxcTsCMnk="
    ]
  },
  {
    "id": "international-cinenanar",
    "name": "Cine Nanar",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/cine-nanar-1080p.png",
    "s": [
      "LzU6NzByZmMlNSU5aDw/XyIvLykiOmQ+Pic8IiAxeFAqICkubTw/Yy8gKC8pNiVFaSx9Mns="
    ]
  },
  {
    "id": "international-cineromantico",
    "name": "Cine Romantico",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/cine-romantico-720p.png",
    "s": [
      "LzU6NzByZmM7fTo/djFnQjN1ICwkKmcvMyM8MiMtOV8zbyAiN2d4fGp8e3l9Z24JcXF/dmwgJT9wISglMTokHypyO398KS0/cTQ8OyoANVkmLyAiLwEtcWd0cW5zb2cA"
    ]
  },
  {
    "id": "international-cinewesternfrance",
    "name": "Cine Western (France)",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/cine-western-france-1080p.png",
    "s": [
      "LzU6NzByZmM+IS5mdWhnAGo7NyssZSghOHx5YXRuNQlqMy8sNjwsInI5Int3aW4HaTEiJjonPDgsYic5MnE3XCYmJ2k3PmY8My0wOiwsIh4mLCl3c394fXI2MDoqOTdCM2wtLi0tPiksOCwkK3IkUCw0OiItPSJjLyAoLyk2JUVpLH0yew=="
    ]
  },
  {
    "id": "international-cinemarussia",
    "name": "Cinema (Russia)",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/cinema-russia-576p.png",
    "s": [
      "LzU6NzByZmMsODszJDJuHyQoICIxKSQtcTkzeXRtZAZoNTwmICM6YSl9KGdqMjlfKG8jdDZw"
    ]
  },
  {
    "id": "international-cinewow",
    "name": "CineWow",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/cinewow.png",
    "s": [
      "LzU6NzByZmM3IDpmdDElHyYvOiItKTkgPjVnJCpwPl00bi0uLS0+IyhhOjJqNjhVIjlgKnA9cQ=="
    ]
  },
  {
    "id": "international-classiquetv",
    "name": "Classique TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/classique-tv-360p-6f1c2ec605.png",
    "s": [
      "LzU6NzByZmMsOCQgdHElQzEoKGkgJyRjPCAoJTY2J0Qibi0rIjs6JS45LHk1MzdIKyg9M20lejln"
    ]
  },
  {
    "id": "international-cmctv",
    "name": "CMC TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/cmc-tv.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4UioiOjFtIDt2a3Vwb31wNVwkbiIuNS1nIWw5cQ=="
    ]
  },
  {
    "id": "international-cmcusa",
    "name": "CMC-USA",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/cmc-usa-country-music-channel-720p-8a071853aa.png",
    "s": [
      "LzU6NzByZmM3OyU/Mzp4QjMzKyYuIScrMiktPyQ3OUIzKCAgbSsmIXB9fWR0antdLjcraHMXJi47f3BlNjd5QSsgNysqOz1iMn88bg=="
    ]
  },
  {
    "id": "international-cowboymoviechannel",
    "name": "Cowboy Movie Channel",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/cowboy-movie-channel.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmJSo5N0IzMSImOic8OHB/ezMnbGUDImwocXd8ZHhpKXx7JDtvAGoke3IiLHF8O319MHIAZm4PDR1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "international-cumbiamix",
    "name": "Cumbia Mix",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/cumbia-mix-532fc42401.png",
    "s": [
      "LzU6NzByZmM8ICYjIXEiRygsJz9tKyYhcA8cGwcWF3wOGWEuLSwsNHEheiN9"
    ]
  },
  {
    "id": "international-dancetv",
    "name": "Dance TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dance-tv.png",
    "s": [
      "LzU6NzByZmMyfStkayg5QyslLSYwPGc4KWMtNys8M0UiLSsxKjsgIzEjJzNqbXlVJi8tIjctJSkpJTo/KjE5XyJvI3Q2cA=="
    ]
  },
  {
    "id": "international-dwnews",
    "name": "DW News",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/dw-news.png",
    "s": [
      "LzU6NzByZmM7Oyg7ISwiQyIgI3ZzemctNC0kNywlM1VpLyszbCAlP3AgICAgcGQBdnR7dXZnLTssODszJDJnAXVuPTMxLSghb35mJTEtM1AqESImOiQgPytiJGUwZw=="
    ]
  },
  {
    "id": "international-eettv",
    "name": "EET TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/eet-tv-1080p-not-24-7-4e718d71b59f4efd09f7.png",
    "s": [
      "LzU6NzByZmMzJT8zaywiQyIgIy0sZiojMmMsMzEzP0cibisiNzw/YjJ/PG4="
    ]
  },
  {
    "id": "international-fashionbox",
    "name": "FashionBox",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fashion-tv-aa7f9461cf.png",
    "s": [
      "LzU6NzByZmM7LTo+d3E3XzMoJWkwI2YgNjoseTE6JUUYJy80KyEmIj0jMQkoOjJYMiwRJjcjZjwzLTA6LCwiHypyO38="
    ]
  },
  {
    "id": "international-fashiontvparisloriginal",
    "name": "FashionTV Paris L'Original",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fashion-tv-aa7f9461cf.png",
    "s": [
      "LzU6NzByZmM6KC4zaDk3QjNyYCI1OiAoOiNnIjNwNFcjIyxydH5kdGwqfnt0bjABangof3pleX5vfHhhdTplVHd1EXZzeHl8bXR5YnYAHn0UbiMmLSEvKSw4Zzt2Km4="
    ]
  },
  {
    "id": "international-fashiontvsecrets",
    "name": "FashionTV Secrets",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fashion-tv-aa7f9461cf.png",
    "s": [
      "LzU6NzByZmMsPyg/az44WDEoKzBtKyYhcC05P2opZx4vLT1oMDw7KT4hZzt2Km4OBhcdGBAbCAUWCHRgcjxmUnR4eXF3KS16OXstNydvYVAmcSxhAh4WDxMFDBgRAAV0BBUHCA11LzgpEzozJi0zRTRnDxEcCwYCCwkHAhoYE38VBHMhIjshJTAiYjcrO31dLicrNDcxJSl5LyY4MTo4RRgtJzEmOz0+Oi0ka3Q="
    ]
  },
  {
    "id": "international-filmboxfestival",
    "name": "FILMBOX+ Festival",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/filmbox-plus-festival-ad4ed8d509.png",
    "s": [
      "LzU6NzByZmM7LTo+dnE3XzMoJWkwI2YgNjoseTE6JUUYJycrLiomNAAtOyItMCNCIh4vMygXeH5vfGYmKT4vXS4yOmkuezx0"
    ]
  },
  {
    "id": "international-fonmusic",
    "name": "FON Music",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/fon-music.png",
    "s": [
      "LzU6NzByZmMrIj07azIzVS4gLSMtZjs5cC8tOGorOEUqND0uIGc5ID41JT82K3hcdDR2"
    ]
  },
  {
    "id": "international-globalfashionchannel",
    "name": "Global Fashion Channel",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/digital-fashion.png",
    "s": [
      "LzU6NzByZmMvOSsxIzx4RSItKygwJSwoNi1nNSoyeV0uLysmMWcuIDAuKDojPiVZLi4gJCspJyI6IGYxKTA0UCsnLzQrISYiPCQoOCs6Oh43LS8+LyE6OHEheiN9"
    ]
  },
  {
    "id": "international-grandcinema",
    "name": "Grand Cinema",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/grand-cinema.png",
    "s": [
      "LzU6NzByZmM4LyA4IDI3WSsyYDAtO2cgNjoseS0zJR40NTwiIiVnIWw5cQ=="
    ]
  },
  {
    "id": "international-gravitasmovies",
    "name": "Gravitas Movies",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/gravitas-movies-1080p-0311d486e7.png",
    "s": [
      "LzU6NzByZmM7ei0xdjo0VC4peXY7ZiogMDktMDcwOEVpLyszbA87LSklPTc2ABteMSgrNG0lejln"
    ]
  },
  {
    "id": "international-greatmovies",
    "name": "GREAT! Movies",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/great-movies-1080p-9cc0399e3e.png",
    "s": [
      "LzU6NzByZmM+IS5mdGhjAmovLzUxKT0lKSksODE6JEVqJjwiIjwkIyklLCVoLDdcNDQgIDYjZHsleiw+az47UCAoYDM1ZzkgPjUlPzYreVAqJn52dH16YTEtOyQkKz9HIiQgMyY6PWE4Piw3MTI5Ry4kPWowKSQ/KiIuIy5wJl0mOCIuMDxnIWw5cQ=="
    ]
  },
  {
    "id": "international-greatromance",
    "name": "GREAT! Romance",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/great-romance-1080p-7315cca1df.png",
    "s": [
      "LzU6NzByZmM+IS5mdGhjAmovLzUxKT0lKSksODE6JEVqJjwiIjwqJC0lOiIoPiUcNCAjNDYmLjk0YXE3MTMlHyYsLyAqZj06cDg6eyAqe0Z2bCB1bDglLSYgICUxcDdcIHF/cHZ7ZCI+Pjs3MTYgVCIvOiIxPGQrLSkoIiY3JFg0NSMmMGU6LTI/PDgiKj0eNy0vPi8hOjhxIXojfQ==",
      "LzU6NzByZmM+IS5mdGhjAmovLzUxKT0lKSksODE6JEVqJjwiIjwqJC0lOiIoPiUcNCAjNDYmLjk0YXE3MTMlHyYsLyAqZj06cDwlNzwzP0Izbi8qJHh4e2p/ZDgkLSRQMyg4IiYmPSktOGQxNzo3RSQpPC4wPCQtLGE6NygsI18gNCVoMyQoNTMlOiJrMmVEfw=="
    ]
  },
  {
    "id": "international-grjngowesternmovies",
    "name": "Grjngo Western Movies",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/grjngo-western-movies-25eda1bffe.png",
    "s": [
      "LzU6NzByZmM+ISYxKjEzRTAuPD9uLzsmMSsme3ZyMlppMi8qMD0nK3E7PCQpcSJHaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "international-hallmarkmoviesmore",
    "name": "Hallmark Movies & More",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hallmark-movies-more.png",
    "s": [
      "LzU6NzByZmM7Ljs0cWYmWyg4IyB3ZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkCISQtdCZ9Ki08f3A3cG00A3ZyfCF6K396PHR6MiQ6ZgV0JS12dCx9Yy8+JjIaOzNXJjQiMxwwPCEwYSg7NnI3RjRuIyYwPCw+cSF6I31gN1U0bzYyLicWLzctJzggMx9Venh3fnp5fnxm"
    ]
  },
  {
    "id": "international-hbolatinamerica",
    "name": "HBO+ Latin America",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hbo-latin-america-e891377a8e.png",
    "s": [
      "LzU6NzByZmMsODszJDI/XyBvISktLT0kMWIqOShwHnMIbj4rIjElJSw4Zzt2Km4="
    ]
  },
  {
    "id": "international-heartland",
    "name": "Heartland",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/heartland.png",
    "s": [
      "LzU6NzByZmNtYS8lNnJkHzQ1PCIiJSEjLDgsJGs8OVxoMSIYcnp5Y218eG9wb3sDcHN6fnN8ZH1wPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "international-horrortv",
    "name": "Horror TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/horror-tv-42ea26ab858751715c19.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwbwIjInx+cSpkLz0vL3txZm4JaiAsfnRlcHg5KSozIWs1AHMjYSoiJiAqOj89eChsIwk="
    ]
  },
  {
    "id": "international-impacttvdance",
    "name": "Impact TV Dance",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/impact-tv-dance-9f5145f233.png",
    "s": [
      "LzU6NzByZmMwIiU/Kzp4RTEoIzciKz1iMyU/M2o3OkJoJS8pIC09OnEheiN9"
    ]
  },
  {
    "id": "international-impacttvmanele",
    "name": "Impact TV Manele",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/impact-tv-manele-23a4b49edec345e8a6de.png",
    "s": [
      "LzU6NzByZmMwIiU/Kzp4RTEoIzciKz1iMyU/M2o3OkJoKCM3Iis9Eys6Zzt2Km4="
    ]
  },
  {
    "id": "international-kisskissitaliatv",
    "name": "Kiss Kiss Italia TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/atv.png",
    "s": [
      "LzU6NzByZmNqdXtjdmZhACUkeX9wZjo4LSkoOykwNVppLyszbAMCGAl8eHkpNiBUNDU8IiIlZjwzLTA6LCwiHypyO38="
    ]
  },
  {
    "id": "international-kisstv",
    "name": "Kiss TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kiss-tv-b367c9e71e.png",
    "s": [
      "LzU6NzByZmMrOmc0NzA3VSQgPTMqJi5iLSNmPSwsJUUxbi9xcXEqfGx9ZGR0aGYccyQrfm4peno7YXFhJGdvACYgfXZweWchbDlx"
    ]
  },
  {
    "id": "international-m20music",
    "name": "M20 Music",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/m20-music.png",
    "s": [
      "LzU6NzByZmMsODszJDI1VSkkfGp3K30uZ3p+NX1mZAVzeXh2Iit7fWl4e2B9Z2VVdiAqd20lOjo7Imc4ICt5XS43K2gQfnt6bXRxYH1wI1kjFgwrKAt4DTADZjUtKjhaKyg9MxwqeHxpeHlmdXE7AjJ5"
    ]
  },
  {
    "id": "international-madeinhollywood",
    "name": "Made in Hollywood",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/made-in-hollywood.png",
    "s": [
      "LzU6NzByZmM8Iyc4IDwiWCgvfWomJj1hMTZnJSQyJUQpJmAwNjolYis6ZiYpPi9dLjI6aS57PHQ="
    ]
  },
  {
    "id": "international-madrasfmtv",
    "name": "Madras FM TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/madras-fm-tv.png",
    "s": [
      "LzU6NzByZmM6KC4zdG14RyIlKSJtIScqMCEoOCw+PR8kLiNoLyE/KTwtOiJqNj0LKiAqNSI7LyErOmY7JDE/VyIyOmkuezx0"
    ]
  },
  {
    "id": "international-magictv",
    "name": "Magic TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/magic-tv-romania-b0daf58fd7.png",
    "s": [
      "LzU6NzByZmMrOmc0NzA3VSQgPTMqJi5iLSNmOyQ4P1IzN2F+cX0vdW8oK3twPG4JanV/fnNlKHlsKGRjdGllUiMnKCJ1Ln1iMn88bg=="
    ]
  },
  {
    "id": "international-manoranjantv",
    "name": "Manoranjan TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/manoranjan-tv.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH56eSg+JUUiM2AqcD1x",
      "LzU6NzByZmM8KCd4NTYlWSg2YDM1ZyY4K2MlPzM6eQB3cH1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "international-mas23tv",
    "name": "Mas23 TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mas23-tv-e8228c1913.png",
    "s": [
      "LzU6NzByZmMyIz8/KXEzWyIyKzU1LTtiPCMkeSk2IFRoLC80cXs9OnEheiN9"
    ]
  },
  {
    "id": "international-mbc",
    "name": "MBC",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mbc-bollywood.png",
    "s": [
      "LzU6NzByZmMsJC17IjwmHCsoOCJtLS0rOiIsLjE8Ml9pLyszbCQgOjpjKz8xMjlHLi9jKiErZC4wICUvMjA5VWh0enEmKn18O3stNSNmNwN3eHxydiwtfmt1f291bGEHc24nKSctMWIyfzxu"
    ]
  },
  {
    "id": "international-metaleitortv",
    "name": "Metaleitor TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/metaleitor-tv-c73eb9b874.png",
    "s": [
      "LzU6NzByZmMpP3tmazM/RyJvITcmJiotLDgsJGs8OVxoLCszIiQsJSsjOyIzAGIDdCV9dHd6ZiUxKCwuazJlRH8="
    ]
  },
  {
    "id": "international-mn",
    "name": "MN+",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mn-plus.png",
    "s": [
      "LzU6NzByZmM8KCdiayw9SCAuYCotZyUlKSlmMiwsPQBoDAA3Lz06dW5jARoWKWUcARUPaA4GOSAqP3BnazJlRH8="
    ]
  },
  {
    "id": "international-moviedomefamily",
    "name": "Movie Dome Family",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/movie-dome-family.png",
    "s": [
      "LzU6NzByZmM+IS5mdWhhAGoqISQrLiAgMj8uMzcyN19qLCExKi0tIzIpLzcoNjpIajUtK248OSU8O2c3KD4xWGk1OGgzJCg1MyU6Imo+O1Z3cXlwcmUiIzwkLz8pMiVWIjMjJi1lJCMpJSwyKjIzVyYsJys6ZT0vM2M5OiQmOlg0NWAqcD1x",
      "LzU6NzByZmM8KCd7MDpnHDczISNtPDo6bWIoOyQ4Px8zN2ErKiYsLS1jKDsib2YGcHBjLCwrISo2ICQlIjokXCYvYyosPiApOyMkMyM+O1grOGMzICRmPDMtMDosLCIfKnI7fw=="
    ]
  },
  {
    "id": "international-moviesaction",
    "name": "Movies Action",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/movies-action-c8f8a7fb42.png",
    "s": [
      "LzU6NzByZmMsJC17JDIxHCEgPTNtLS0rOiIsLjE8Ml9pLyszbDwxfG59ZiYpPi9dLjI6aS57PHQ="
    ]
  },
  {
    "id": "international-moviesthriller",
    "name": "Movies Thriller",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/movies-thriller.png",
    "s": [
      "LzU6NzByZmMsJC17JDIxHCEgPTNtLS0rOiIsLjE8Ml9pLyszbDwxfG5+ZiYpPi9dLjI6aS57PHQ="
    ]
  },
  {
    "id": "international-moviesphere",
    "name": "MovieSphere",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/moviesphere.png",
    "s": [
      "LzU6NzByZmMyKS0/JC83UiwgKSJuJTphLCM8JCY6eFcyLSI0IDosKTFiJyxqNjhVIjlgKnA9cQ==",
      "LzU6NzByZmM+IS5mdWxjAmotJygtOy4tKyk6IjA7P15qLCExKi06PDcpOzNoJyNcKGw0L3Y9eWI+ISgxLHEiR2gxIiY6JCA/K2IkZTBn"
    ]
  },
  {
    "id": "international-moviespheregold",
    "name": "MovieSphere Gold",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/moviesphere-gold-wfxt-fda6a3a097.png",
    "s": [
      "LzU6NzByZmM8KCd7MChkHDczISNtPDo6bWIoOyQ4Px8zN2ErKiYsLS1jKDsib2cFdHljIjQ7Kj42PDklJjA7QSYvYy4sJiQ1LDgsJDxyIlAlLSFoMyQoNTMlOiJrMmVEfw=="
    ]
  },
  {
    "id": "international-musicinformationchannel",
    "name": "Music Information Channel",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/music-information-channel-720p.png",
    "s": [
      "LzU6NzByZmMyJSp4NjY3Q2k0PWguISpjMyU/M2oyP1JpLH0yew=="
    ]
  },
  {
    "id": "international-musictime",
    "name": "Music Time",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/music-time-7a720128718520a08fe3.png",
    "s": [
      "LzU6NzByZmNtIisvLzVkUz50fSxuICU/ciAgICBxY1IiLzo0ICwnYjwjJHlyZ2VuNzQ9Lxx8eX9wdS0yfT1mBiR4e3AhLHl5ZygtNSNmMFVxeHYkcHx5ej1iOjI1cCZdJjgiLjA8ZyFsOXE="
    ]
  },
  {
    "id": "international-muztvuzbekistan",
    "name": "Muz TV Uzbekistan",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/muz-tv-uzbekistan-218f3c70a9.png",
    "s": [
      "LzU6NzByZmMsODszJDJuHyQoICIxKSQtcTkzeXRvYAJoNTwmICM6YSl9KGdqMjlfKG8jdDZw"
    ]
  },
  {
    "id": "international-muztv",
    "name": "Muz-TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/muz-tv-576p.png",
    "s": [
      "LzU6NzByZmMsODszJDJuHyQoICIxKSQtcTkzeXRtZgFoNTwmICM6YSl9KGdqMjlfKG8jdDZw"
    ]
  },
  {
    "id": "international-navahangtv",
    "name": "Navahang TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/navahang-tv-f7ef0d9d83.png",
    "s": [
      "LzU6NzByZmM3IDp4Kz4gUC8gICBtJCA6OmMhOjZwJUU1JC8qbSV6OWc="
    ]
  },
  {
    "id": "international-nijamtvkb",
    "name": "Nijam TV KB",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nijam-tv-kb-dd26fe60e9ecb4ac23f8.png",
    "s": [
      "LzU6NzByZmMxJSM3KCsgHy4vKi4iJSg4LSUxeCwxeV8uKy8qNz5mIjYmKDsxKXhcdDR2"
    ]
  },
  {
    "id": "international-nost",
    "name": "NOST",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nost-5d9e212ea1.png",
    "s": [
      "LzU6NzByZmM+YSoyK3E9XSg2KjM1ZiojMmMlPzM6ZB4pLj0zHH97fC9jOTokJjpYNDVgKnA9cQ=="
    ]
  },
  {
    "id": "international-now70s",
    "name": "NOW 70s",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/now-70s.png",
    "s": [
      "LzU6NzByZmMtLSIjMTo4UCZsIi4kID0iNiIueyswIQZ3MmM1IiM8ODoiZCJ9amUEaSAjJiQhZzgpYzk6JCY6WDQ1YTUiIzw4OiIIF2gzP1YvNSAuLS9kIjA7fmY2ciRQLDQ6Ii1nOSA+NSU/Nit4XHQ0dg=="
    ]
  },
  {
    "id": "international-number1damar",
    "name": "Number 1 Damar",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/number-1-damar-4cc86fcabb.png",
    "s": [
      "LzU6NzByZmM9fHg1dW04XWksKyMqKT0+NjwlM2sxM0VoNycjJicmIjM1JT8zOnlcMyopIjYhIT4zKj46LCkzHiUzISYnKyg/KxN8NXw6Zwh/dnklcHx5YiwhIDpqPD5EKSoiLjA8ZyFsOXE="
    ]
  },
  {
    "id": "international-number1dance",
    "name": "Number 1 Dance",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/number-1-dance-6aebd67856.png",
    "s": [
      "LzU6NzByZmM9fHg1dW04XWksKyMqKT0+NjwlM2sxM0VoNycjJicmIjM1JT8zOnlcMyopIjYhIT4zKj46LCkzHjIePTMxLSghAHkqbyBtN1B/IC0hd3wWfXA8JTc8Mz9CM28jdDZw"
    ]
  },
  {
    "id": "international-ockoblack",
    "name": "Ocko Black",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ocko-black-af9a30251c.png",
    "s": [
      "LzU6NzByZmM7LTo+d3E3XzMoJWkwI2YgNjoseTE6JUUYLi0sLBcrID4vInk1MzdIKyg9M20lejln"
    ]
  },
  {
    "id": "international-ockostar",
    "name": "Ocko Star",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ocko-star-62423063ef.png",
    "s": [
      "LzU6NzByZmM7LTo+cXE3XzMoJWkwI2YgNjoseTE6JUUYLi0sLBc6OD4+ZiYpPi9dLjI6aS57PHQ="
    ]
  },
  {
    "id": "international-oxygenmusic",
    "name": "Oxygen Music",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/oxygen-music.png",
    "s": [
      "LzU6NzByZmMwNDAxIDE7RDQoLWkrPXN+a3h6eS0zJR4oOTcgJiYkOSwlKngobCMJ"
    ]
  },
  {
    "id": "international-oyemusic",
    "name": "Oye Music",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/oye-music-21df8004a7fe160de75f.png",
    "s": [
      "LzU6NzByZmM7KTo/MT4lWSYvOjFtJCA6Oi4mLms8OR8uL2EoOi0kOSwlKj4pLHlePiQjMjAhKmIyfzxu"
    ]
  },
  {
    "id": "international-p2mtv",
    "name": "P2M TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/p2m-tv.png",
    "s": [
      "LzU6NzByZmMpKCZkay8kXmonJi5tJiw4ZX97ZnJwJUU1JC8qbDglLSZiJGUwZw=="
    ]
  },
  {
    "id": "international-paniktv",
    "name": "Panik TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/panik-tv-508e8891f4.png",
    "s": [
      "LzU6NzByZmMzJT8zMSl4QjMzKyYuO2cjKSRzZ3xsYB43ICAuKDw/Yy8tJz8uKyAeNy0vPi8hOjhxIXojfQ=="
    ]
  },
  {
    "id": "international-persianafolk",
    "name": "Persiana Folk",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/persiana-folk-71f4eb5b1332a70639fb.png",
    "s": [
      "LzU6NzByZmMsIyc+KSx4QSIzPS4iJihiMyU/M2o3OkJoMjo1JikkYjJ/PG4="
    ]
  },
  {
    "id": "international-persianakore",
    "name": "Persiana Kore",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/persiana-kore.png",
    "s": [
      "LzU6NzByZmM0Izs+KSx4QSIzPS4iJihiMyU/M2o3OkJoMjo1JikkYjJ/PG4="
    ]
  },
  {
    "id": "international-persiananostalgia",
    "name": "Persiana Nostalgia",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/persiana-nostalgia-66d519d28e.png",
    "s": [
      "LzU6NzByZmMxIzo+KSx4QSIzPS4iJihiMyU/M2o3OkJoMjo1JikkYjJ/PG4="
    ]
  },
  {
    "id": "international-persianavibe",
    "name": "Persiana Vibe",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/persiana-vibe-7d4357f94b7f5a0aa039.png",
    "s": [
      "LzU6NzByZmMtLTk+KSx4QSIzPS4iJihiMyU/M2o3OkJoMjo1JikkYjJ/PG4="
    ]
  },
  {
    "id": "international-pmcroyale",
    "name": "PMC Royale",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pmc-royale.png",
    "s": [
      "LzU6NzByZmMvISokKjc6Qmk2IDRtJCA6OmMhOjZwJUU1JC8qbSV6OWc="
    ]
  },
  {
    "id": "international-powerlove",
    "name": "Power Love",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/power-love-22231aafb3.png",
    "s": [
      "LzU6NzByZmMzJT8zMSl4QSg2KzUiODliPCMkeDEteUErLjgibCQmOjpiOjssM3lBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "international-powertrkakustik",
    "name": "Power Türk Akustik",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/powerturk-akustik-bdcb562537.png",
    "s": [
      "LzU6NzByZmMzJToiIDF4QSg2KzUiODliPCMkeDEteUEzNDwsIiM8PyslInkkNCNCMyglaTAlICBwPCU3PDM/QjNvI3Q2cA==",
      "LzU6NzByZmMzJT8zMSl4QSg2KzUiODliPCMkeDEteUEzNDwsIiM8PyslInkkNCNCMyglaTAlICBwPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "international-powertrktaptaze",
    "name": "Power Türk Taptaze",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/powerturk-taptaze-43fed69de8.png",
    "s": [
      "LzU6NzByZmMzJT8zMSl4QSg2KzUiODliPCMkeDEteUEzNDwsNyk5OD42LHkxPiZFJjsraTAlICBwPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "international-publictvfolkmusic",
    "name": "PUBLIC TV Folk music",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/public-tv-folk-music.png",
    "s": [
      "LzU6NzByZmMvOSs6LDwiRzMkIjIkPWcvMGIgOGovI1MrKC0zNS4mIDQhPCUsPAkDaDcnIyYnZyFsOXE="
    ]
  },
  {
    "id": "international-qelloconcertsbystingray",
    "name": "Qello Concerts by Stingray",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/qello-concerts-by-stingray.png",
    "s": [
      "LzU6NzByZmMzIz0jNnElRS4vKTUiMWcvMCFmOyQxP1ciMjpoMi0lIDBhODMpMzkBd3BjKiwmPT46LSV5Nj47QjIvKTM1OCU5LGMkNzYrM0NpLH0yew=="
    ]
  },
  {
    "id": "international-qmusic",
    "name": "Qmusic",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/qmusic.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4QCo0PS4gZicgcD0kIzY2NR4xKCoiLCAlP3EheiN9"
    ]
  },
  {
    "id": "international-radioitaliatv",
    "name": "Radio Italia TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/radio-italia-tv.png",
    "s": [
      "LzU6NzByZmMtLS0/KjYiUCsoLzM1ZignPiEoPz86Mh8pJDpoKyQ6YzMlPzNqbWYIdHB/cGwaKCg2IyAiJDM/UBMXYTQ3OiwtMnx6eTYrJFQmLB4rIjElJSw4Zzt2Km4="
    ]
  },
  {
    "id": "international-rdssocialtv",
    "name": "RDS Social TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rds-social-tv.png",
    "s": [
      "LzU6NzByZmMrOjozK2l4UD4vLyg3PGcvMCFmBAEMBV4kKC8rFx5mJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "international-retromusictv",
    "name": "Retro Music TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/retro-music-tv-1080p-610715c3c9.png",
    "s": [
      "LzU6NzByZmMsODszJDJ4XCIlJyY0JzsncS8zeTc6IkMoNThoMCUgIGU+LCI3MCJHdW89KiokZjwzLTA6LCwiHypyO38="
    ]
  },
  {
    "id": "international-rumbamixtv",
    "name": "RumbaMix TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rumbamix-tv-732689360a.png",
    "s": [
      "LzU6NzByZmMzJT8zaDogVnJvOjFwfnliPSU9MylxNV4qbz4ibCogODogZjssJyJHFBMaaDMkKDUzJToiazJlRH8="
    ]
  },
  {
    "id": "international-rvtvfolksongs",
    "name": "Rv tv folk songs",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rv-tv-folk-songs.png",
    "s": [
      "LzU6NzByZmMpOjo5KSoiWCgvPWowLTs6Oj54Yms2OB40KDouICkrIDohJiAsOiVudHBhMSosLCNxIXojfQ=="
    ]
  },
  {
    "id": "international-shansontv",
    "name": "Shanson TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/shanson-tv-576p-3c01614e19.png",
    "s": [
      "LzU6NzByZmMsODszJDI/XyBvOi8mOz0+Oi0keCYmOURoLScxJmd+fG91Zzt2Km4="
    ]
  },
  {
    "id": "international-skyfolktv",
    "name": "Sky Folk TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sky-folk-tv-93e92c79b3.png",
    "s": [
      "LzU6NzByZmM6OWc6LCkzHzQqNyEsJCJiMidmOiwpMx8qcjt/"
    ]
  },
  {
    "id": "international-sonymovies",
    "name": "Sony Movies",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-movies-563051ab.png",
    "s": [
      "LzU6NzByZmM+YSoyK3E9XSg2KjM1ZiojMmMlPzM6Zx40LC0YdHp5PHAvISMrNCUfKnI7fw=="
    ]
  },
  {
    "id": "international-stingrayclassicrock",
    "name": "Stingray Classic Rock",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/stingray-classic-rock.png",
    "s": [
      "LzU6NzByZmMzIz0jNnElRS4vKTUiMWcvMCFmOyQxP1ciMjpoLDssYW58eDchLHtcKC86NSYpJWMsLSQlMDExRTExIjIwZyQtLDgsJGsyZUR/"
    ]
  },
  {
    "id": "international-stingraydjazz",
    "name": "Stingray DJAZZ",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/stingray-djazz.png",
    "s": [
      "LzU6NzByZmMzIz0jNnElRS4vKTUiMWcvMCFmOyQxP1ciMjpoJyIoNiVhLTwkPjJCaiwhKTc6LC0zYzo3KCwjXyA1ODcvPTpjMi06IiAteFx0NHY="
    ]
  },
  {
    "id": "international-stingrayeurohits",
    "name": "Stingray Euro Hits",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/stingray-euro-hits-54022f2ac6.png",
    "s": [
      "LzU6NzByZmMzIz0jNnElRS4vKTUiMWcvMCFmOyQxP1ciMjpoLDssYW19fTchLHtcKC86NSYpJWMsLSQlMDExRTExIjIwZyQtLDgsJGsyZUR/"
    ]
  },
  {
    "id": "international-stingrayrememberthe80s",
    "name": "Stingray Remember the 80s",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/stingray-remember-the-80s.png",
    "s": [
      "LzU6NzByZmM7fSA7LWhlSDUoK345PWcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnsxLj9aNy8kIDQxPyZnYyQ3KzYwVDQ1YSgwLWR9bXQoMjZyO14pNTwiIiRmPz4hOiMrOCJHNy07NGwlKD8rKTt4KGwjCQ=="
    ]
  },
  {
    "id": "international-stingraytodayskpop",
    "name": "Stingray Today's KPOP",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/stingray-today-s-kpop.png",
    "s": [
      "LzU6NzByZmMzIz0jNnElRS4vKTUiMWcvMCFmOyQxP1ciMjpoLDssYWx9fjchLHtcKC86NSYpJWMsLSQlMDExRTExIjIwZyQtLDgsJGsyZUR/"
    ]
  },
  {
    "id": "international-stingraytodayslatinpop",
    "name": "Stingray Today's Latin Pop",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/stingray-urban-beat-9bd52aa87f.png",
    "s": [
      "LzU6NzByZmMzIz0jNnElRS4vKTUiMWcvMCFmOyQxP1ciMjpoLDssYW51eTchLHtcKC86NSYpJWMsLSQlMDExRTExIjIwZyQtLDgsJGsyZUR/"
    ]
  },
  {
    "id": "international-supermusicatv",
    "name": "Supermusica TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/supermusica-tv-52340ed26b.png",
    "s": [
      "LzU6NzByZmM9LSo9MC87UD8sKyMqKWckKSE8OjE2Jl0mOGAkLCVmJDM/ZiUxLTNQKnVhNDY4LD4yOTo/Jj54XHQ0dg=="
    ]
  },
  {
    "id": "international-tele7music",
    "name": "Tele7music",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tele7music-ea4d7164c47681250521.png",
    "s": [
      "LzU6NzByZmMzJT8zayszXSJ2IzIwISpiLSNmPikseUIzMysmLmcgIjspMXgobCMJ"
    ]
  },
  {
    "id": "international-tensionstv",
    "name": "Tensions TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tensions-tv-01b59f0a6efe8b0d2522.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwb1UlcX8kJilkfD4qf3txbG4DaiN8JHVlLH5seXtjI2lgBXclYSoiJiAqOj89eChsIwk="
    ]
  },
  {
    "id": "international-tharunmovies",
    "name": "tharun movies",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tharun-movies.png",
    "s": [
      "LzU6NzByZmMsODszJDI/XyBvIi41LSsjJ2IqOWs2OB4TKS81NiYkIyklLCUtMyUeKyg4Im0lejln"
    ]
  },
  {
    "id": "international-thikanatv",
    "name": "Thikana TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/thikana.png",
    "s": [
      "LzU6NzByZmNqKC1lfGdnCHNxKCYiZjo4LSkoOykwNVppLyszbDwhJTQtJzcxKXlFLyglJi0pPTpwPCU3PDM/QjNvI3Q2cA==",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cCJZLiovKSI8P2IsODszJDJ5RTUgLSwwZT99Pn1mOyoxOR8qcjt/"
    ]
  },
  {
    "id": "international-totalmusic",
    "name": "Totalmusic",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/totalmusic-1080p-4921970701.png",
    "s": [
      "LzU6NzByZmM8KCd4cW87VCMoLyAxJzw8cS8mO2ozP0cibi1wJiw6YwsjPTcpMiNCLiJhFAIXBQUJCRY+KSwJVCkiYSoiOz0pLWIkZTBn",
      "LzU6NzByZmM8KCd4IjM5UyYtYCIvLSI4PiEsMiw+eFIoLGErKj4sYzx7LDI2cAJeMyAiKjY7IC9wHwgJCRYAdBgpIjQcLScvcCEoJTE6JB8qcjt/"
    ]
  },
  {
    "id": "international-totalmusic80s",
    "name": "Totalmusic 80s",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/totalmusic-80s-1080p-4c7ec66995.png",
    "s": [
      "LzU6NzByZmM8KCd4IjM5UyYtYCIvLSI4PiEsMiw+eFIoLGErKj4sYzx7LDI2cAJeMyAiKjY7IC8AdHklagwXbgsIGAIcICU/ACknNWoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "international-tracelatina",
    "name": "Trace Latina",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/trace-latina.png",
    "s": [
      "LzU6NzByZmM+IS5mdG5lAGo1PCYgLT06cjg7NyY6OlAzKCAmbiMlIygoPSBoKWcBIixgJi4pLiVxOD95NTM3SCsoPTNsKSQrb314ZXRyIkMmIiszNWU9Pj4vLDokKz9fJmwlKyw/LTgpYzk6JCY6WDQ1YCpwPXE="
    ]
  },
  {
    "id": "international-traceuk",
    "name": "Trace UK",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/trace-uk.png",
    "s": [
      "LzU6NzByZmM7fiViMTExATAyJT01JmcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnssayEBJiApJSx6f3w8Yx0kJDwzbgADYCpwPXE="
    ]
  },
  {
    "id": "international-trtmzik",
    "name": "TRT Müzik",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/trt-muzik.png",
    "s": [
      "LzU6NzByZmMrOmQiNys7RD0oJWkuLS01PmI9JDFxNV4qbzo1bCUoPyspO3gobCMJ"
    ]
  },
  {
    "id": "international-tvsmusicnetwork",
    "name": "TVS Music Network",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tvs-music-network.png",
    "s": [
      "LzU6NzByZmMtPCd4JzAsSzM3YCQsJWYrKj8oeSIqJVBqNTg0Lj06JTxjIDghOi4fKnI7fw=="
    ]
  },
  {
    "id": "international-urbanaction",
    "name": "Urban Action",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/urban-action-7b1050a7b66295e47a32.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwYVAjeS0ien5keT5/L3txbmVUaiArdnZlfi9tLywwcj01CSF5YSoiJiAqOj89eChsIwk="
    ]
  },
  {
    "id": "international-urbanmix",
    "name": "Urban Mix",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/urban-mix-6ba5172c2e95cc342da5.png",
    "s": [
      "LzU6NzByZmM8ICYjIXEiRygsJz9tKyYhcBkbFAQRG3gfbicpJy0xYjJ/PG4="
    ]
  },
  {
    "id": "international-urbanotv",
    "name": "Urbano TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/urbano-tv-bc3c78e42d.png",
    "s": [
      "LzU6NzByZmNqdSwwcG1jUnV1LSYiZjo4LSkoOykwNVppLyszbDw/OS0uKDgqcCJHMjMsJi0nZi83OSc9KTYlRRg2fHN7enp/bXl+eChsIwk="
    ]
  },
  {
    "id": "international-v2beat",
    "name": "V2 Beat",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/v2beat.png",
    "s": [
      "LzU6NzByZmM7KXglIG9nHzFzLCIiPGcgNjoseTUzN0grKD0zbSV6OWc=",
      "LzU6NzByZmM+Ljt4ITpnQiJxf2k1eispPjhnOiwpMx4rKDgibCQgOjp6ZjUtKjhaNG8jdDZw"
    ]
  },
  {
    "id": "international-vevo70s80s",
    "name": "Vevo 70s & 80s",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vevo-70s-80s.png",
    "s": [
      "LzU6NzByZmM7f3EzdG40RzMzdj8nOWcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnsvMyxdPiY9KCY7PyE1Yx8zMzBhATQgICN7eDoTGA5nO3Yqbg=="
    ]
  },
  {
    "id": "international-vevo90s00s",
    "name": "Vevo 90s & 00s",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vevo-90s-00s.png",
    "s": [
      "LzU6NzByZmM+IS5mdW9jB2ogIyBzeHl5aS94ZGgtN1oyNSspbiE9YWx+fWZrLzpQPi47MzBmJyMoYig7JDg/HzM3YTcvKTAgNj89eSQyMQF3cXtxbj4sOjA4PzAkLCIcMSQ4KHp4Oi0xKHlmNjYiHDUgJTI3LSclK2M5OiQmOlg0NWAqcD1x"
    ]
  },
  {
    "id": "international-vevohiphoprb",
    "name": "Vevo Hip Hop & R&B",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vevo-hip-hop-r-b.png",
    "s": [
      "LzU6NzByZmM7eyBkdSpuXys4KHYhZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkCcHN8JHV4KHRueSpnfGYyCCRxKyFwfip5PXt6MiRpblBxcyx3eix4YzwvZDo8MidadS8vcHQrPiJwGiwgKhc/QQ8uPhUBFw4OcSF6I30="
    ]
  },
  {
    "id": "international-vevolatino",
    "name": "Vevo Latino",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vevo-latino-3e213deca7.png",
    "s": [
      "LzU6NzByZmM+IS5mdW9jB2ogIyBzeHl5aS94ZWgtN1oyNSspbi06YWx+fWBrLzpQPi47MzBmJyMoYig7JDg/HzM3YTcvKTAgNj89eChsIwk="
    ]
  },
  {
    "id": "international-vevopop",
    "name": "Vevo Pop",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/vevo-pop.png",
    "s": [
      "LzU6NzByZmM7fidlcmhvXj53KyEzIWcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKntwLS5EJiY0Myw/eSdsYzk6JCY6WDQ1YCpwPXE="
    ]
  },
  {
    "id": "international-videomixtv",
    "name": "Video Mix TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/video-mix-tv-acff40c098.png",
    "s": [
      "LzU6NzByZmNtYS8lNnJkHzQ1PCIiJSEjLDgsJGs8OVxoMSIYcnlxY218f2J2aXsCdnl3c3twZH1wPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "international-vivarussia",
    "name": "VIVA Russia",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/viva-russia-9fd4352f47.png",
    "s": [
      "LzU6NzByZmNudHp4IjY3RTEiKiltKyYhcD86PnRvZx40MiZ2c3lmOjY6KCQwLCVYJm4+KyIxJSUsOGc7dipu"
    ]
  },
  {
    "id": "international-wildwesttv",
    "name": "Wild West TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wild-west-tv-15cb4b83f39765e8658f.png",
    "s": [
      "LzU6NzByZmMzJSczJC17Bn54YCExLTg5OiIqL2ssIkMiICNoJyE6OHA0PDsqcGEIfm4mKzBnJC0sOCwkai86UD4tJzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "international-xitehitsuk",
    "name": "XITE Hits UK",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/xite-hits-uk-550435d99b1a874d104c.png",
    "s": [
      "LzU6NzByZmM+IS5mdG1iAmo5JzMmJiw4KCM7PTY2OEVqKSczMD0iYSwtJCUwMTFELGwjMSw+OGI+ISgxLHEiR2g1PWomPWQ7bmEnZGovOlA+LSc0N2coITh8eGRxbHtJLjUrKSY8PiMtJzo/Kyt7WS41PTIoZTotMj88OCIqPR43LS8+LyE6OHEheiN9"
    ]
  },
  {
    "id": "international-zbcartoon",
    "name": "ZB Cartoon",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zb-cartoon.png",
    "s": [
      "LzU6NzByZmMsKTsgIC14Sy4tIiYxKig+Ky1nNSoyeUslIi8zNiZmOjYoLDlrMmVEfw=="
    ]
  },
  {
    "id": "international-zicotv",
    "name": "ZICO TV",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zico-tv-cfebb586da.png",
    "s": [
      "LzU6NzByZmM4JiAkJDk3HDEoKiIsZSUlKSlnMS82JFAhIGApJjxmKzU6IDIgMHtdLjcraCl7KGExfX17dy8wHCByPWgqJi0pJ2IkZTBn"
    ]
  },
  {
    "id": "international-international",
    "name": "Музыка Кино International",
    "category": "international",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international-d9e7991e3a0043d4afe0.png",
    "s": [
      "LzU6NzByZmM0JSc5aG54UiY1LSYwPGc4KWMqOSsrM18zbn1wdHtwYzYiLTM9cTsCMnk="
    ]
  },
  {
    "id": "documentaries-4ktravel",
    "name": "4K Travel",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/4k-travel.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmJSo5N0IzMSImOic8OHB/ejV2bjdSc2x7diUpZHhpLSx7JDkyAWpxKnYlLXwpaXwobnUAZm4PDR1oLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "documentaries-adventureearth",
    "name": "Adventure Earth",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/adventure-earth.png",
    "s": [
      "LzU6NzByZmM+OT0zKys/UmogKjEmJj05LSlkMyQtIllqcGMiNmY7LTQ5PTMrcSFENS1gMzVnOSA+NSU/Nit4XHQ0dg=="
    ]
  },
  {
    "id": "documentaries-alone",
    "name": "Alone",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/alone.png",
    "s": [
      "LzU6NzByZmM7f3hudD44VzMyNytxPWcvMyM8MiMtOV8zbyAiN2c/fXAtLDggKyFeNSo9GCIkJiI6E3h5Nj47QjIvKS8mKS0pMSgWIzZwOlAzJD0zbCUoJTFjITo2cCZdJjgiLjA8ZyFsOXE="
    ]
  },
  {
    "id": "documentaries-animalplanet",
    "name": "Animal Planet",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/animal-planet.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoICAuLiklEy8gKDggKwlZIx55dXNnICI7KTF4KGwjCQ==",
      "LzU6NzByZmMrOjozK2x4UD4vLyg3PGcvMCFmITU+YwcSKn1oKiYtKSdiJGUwZw==",
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4ZhcrNjtQK2weKyImLDhyfXxuaGx5QSsgNysqOz1iMn88bg=="
    ]
  },
  {
    "id": "documentaries-autentichistory",
    "name": "Autentic History",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/autentic-history.png",
    "s": [
      "LzU6NzByZmNmKX5jcTk3Bnd2fXN3KyovPnotbnFmYwQkeSgkIi56enEhLDIsPiJQLi0hNW09OmE6LToiaG54UCogNCgtKT4/cS8mO2opZx4qID0zJjpmeGsqfmUnPmJVd3IrfnV4fig8KHA0ID0yUiV5en53LHF6Znp9MHQ7bh4VLS8/OxwfYTo5FhcwKzNfMygtDyo7PSMtNWYmKT4vXS4yOmkuezx0"
    ]
  },
  {
    "id": "documentaries-axmen",
    "name": "Ax Men",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ax-men.png",
    "s": [
      "LzU6NzByZmM9LygyJjxgBWk2OzUvZiojMmMkNzYrM0NoJ31xJ3p8KWgpfGQjbjRQfyV5InZ+LC5neXA1c2xgBHFyfHZ3Lnx4bmMcZAMrNQIRNBQ+ciYQIGYOLBN0MzRdfggaAQ5nOSA+NSU/Nit4XHQ0dngiLDpiKDk7Oho8PlApLysrfnl/f2tqKDI2cSFENS0RKSIlLHEeNAQzK3k3VTRvLSgzOChxb2ooMjZxJkIuJXNidAoZHxYIbGEBeTdVNG86JjEvLDgwPD1rYGgUZQYTCQIXBxkYensNcCQ7JR8mMT4YJyckLTYidHNyHRdhFx4KCA4JAAJ6ew1wJDslHyYxPhgtKSQpYml+FAQPBm4JAAMCZn8Naj4oOngmMDhCIi86emZ/CxgcExoCFxYYdmJ2Cg=="
    ]
  },
  {
    "id": "documentaries-bbcearth",
    "name": "BBC Earth",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bbc-earth.png",
    "s": [
      "LzU6NzByZmM+IS5mdWhvAmogIyBzeH51bC9/ez0qO15qND1qcX5/dXE8JTc8MCNFNG8gKDRmKCE+KyB4MSl5cwUCHTM2LCAjLGELFAYaN0MzKQ9qKyQ6Yy8gKC8pNiVFaSx9Mns="
    ]
  },
  {
    "id": "documentaries-cgtndocumentary",
    "name": "CGTN Documentary",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/cgtn-documentary.png",
    "s": [
      "LzU6NzByZmM6Ii46LCw+HCsoOCIhIyggNmIqMTExeFIoLGErKj4sYzsjKjUiKzhudm8jdDZw"
    ]
  },
  {
    "id": "documentaries-crimejustice",
    "name": "Crime & Justice",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/crime-and-justice.png",
    "s": [
      "LzU6NzByZmM7fT8lIStlUnU5LT8vemcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnstbGYINSgscCI+ej40Yzk6JCY6WDQ1YCpwPXE="
    ]
  },
  {
    "id": "documentaries-crimescenetv",
    "name": "Crime Scene TV",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/crime-scene-tv.png",
    "s": [
      "LzU6NzByZmM7fTo/djFnQjN1ICwkKmcvMyM8MiMtOV8zbyAiN2d4fGp8e3l9ZmYBdnF+dGwgJT9wISglMTokHypyO398KS0/cTQ8OyoANVkmLyAiLwEtcWd1eWZ0b2YCYSAqNG0wPCEwEzoiNzo3XA4lc396eHl9b3x6cCQ7JR8kICcjfgEnKDYrLDgsKiUXJiU9aSA7IChiPyg7Nio4VjM3Pis2OxYlMRMgOCE2MVQpKDs0IDogITo/KjMrOiJHGDI9JipuKCgsYjowLDtrFyYlPWkiLiAoYgUnMiw4M18uND1hIiw6Yic5JDkaLzpQMychNS51Oi0yPzw4Ink3VTRvESE0FyA/ACAoInh6YXMTABwABhwGHAtpfhJjPjJCaR4oMBw9OhMvPiAgJDwvDHZsY2plKS0/cRMvIRo8OUE3IHN3ZSktP3ETLyEaOz9VemR5BRMbAAh6ew1wJDslHxgnORggJyc4OiI9CSY+IlQgLjw+fgEIDm5hfnAkOyUfGCc5GCAnJzg6Ij0JIjo4QyJ8OiIvLT8lLCUmOGM+MkJpHigwHCsmIispJyIaMzdfIDQvICZ1LCJ5LS0lawAwRhgiISk3LSc4AD4oIiwxMQwzN2N2d24oKCxiFjAyADJUMSgtIg4pIiliPyg7Nio4VmEgKjRtFy87ACstJjdiZxcmJT1pHC4+EzgoOSQaPDlfNCQgM35tfg4LDxYFEQ0ffwBkeQNlKS0/cRMvIRo3CUkYIiEyLTw7NWIFB3AkOyUfJjE+ESY6OiUwInRwJDslHyYxPgkiJSxxensLFxUPCX8GDAtidAxvLTs/Zy4wMjluJC4gMyYmPQU7cXhndW5wUCMyYD82JSYTPCMnIiAxIn8mLCt6CiYtJTgpJz8wLHBQIzJgPzYlJhMvPiYgLDszQw4lc3ZyeHhqPig6eD0qO14YMTwoNSEtKS0CKDsgYh9fIygpIi0hPD95LS0laycjXCgeLyMwMTo4OiF0OyA7P1AzICcrLDpvLTs/Zy4wMjluJCkvKS0tJQI+ISxrLDEyWCAkIC42Oyo+NiEsJSY6OFQzNxEuLW4oKCxiPSYmM2t8DgUcCA8Eby07P2cJIygJUDcxETQ3JzspADk7Onh6YXMGER4YBwcEDRYCbGEB"
    ]
  },
  {
    "id": "documentaries-discoverpakistan",
    "name": "Discover Pakistan",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/discover-pakistan.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAoICUmMCBUNTEvLCo7PS0xYjoiNzo3XGgxIiY6JCA/K2IkZTBn",
      "LzU6NzByZmMzJT8zJjs4HysoOCJxfH4/Kz4sNyhxNV4qbiouMCsmOjo+OTcuNiVFJi9hMCYqZjwzLTA6LCwiHypyO38="
    ]
  },
  {
    "id": "documentaries-discoveringchina",
    "name": "Discovering China",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/discovering-china-7465b835f4.png",
    "s": [
      "LzU6NzByZmM5LToiKTYgVGkiLTM1OCU5LGIqOShwOUQzbjh2bHB9eG0vejQjO2JScXUvdHpwfX9ndXpkfTlgAX92dnB6ZyAiOykxeChsIwk="
    ]
  },
  {
    "id": "documentaries-discoveryinternational",
    "name": "Discovery (International)",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/discovery.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoJSc0ICc/KS01Fj4hcTsCMnk="
    ]
  },
  {
    "id": "documentaries-discoveryscience",
    "name": "Discovery Science",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/discovery-science.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoJSc0ICc/KS01FiUmNjNfJCRgKnA9cQ=="
    ]
  },
  {
    "id": "documentaries-docubaytv",
    "name": "DocuBay TV",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/docubay-tv.png",
    "s": [
      "LzU6NzByZmM8L2Q7Ii1vAD4zJXMzLSE1cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoMjFDfnA3NSh8OSk3NWYmKT4vXS4yOmkuezx0"
    ]
  },
  {
    "id": "documentaries-docubox",
    "name": "DocuBox",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/docubox-8c75e6cd45.png",
    "s": [
      "LzU6NzByZmM7LTo+dnE3XzMoJWkwI2YgNjoseTE6JUUYJSEkNiomNAAhLDIsKjtuJjUlaDMkKDUzJToiazJlRH8="
    ]
  },
  {
    "id": "documentaries-documentaryusa",
    "name": "Documentary+ USA",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/documentary-usa.png",
    "s": [
      "LzU6NzByZmM6Kn5vJ25jUn8ieSR3fip7PnUtM3w7ZQJ3cX8jISx5e3EhLDIsPiJQLi0hNW09OmEoKToiaG14UCogNCgtKT4/cS8mO2opZx4qID0zJjpmLj56ezAgaGICIyd+ISZxen9peiw0JGw3A3J2KnB6enF0a316YCZoMB4LCAACAhpkdGp1ZBIKHAN8Ag8aBhERGQAKH2QSChwDfAIPGgYRERkACh9mOzFwMl4kNCMiLTwoPiY8JSM2cG4Efm4mKzBnJC0sOCwkai86UD4tJzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "documentaries-epiccrimes",
    "name": "Epic Crimes",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/epic-crimes.png",
    "s": [
      "LzU6NzByZmM8L2QhNiovVnU0NiIiI3l4cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoKCVEPiZ8MjstKCdveGY7JCwiVDVvI3Q2cA=="
    ]
  },
  {
    "id": "documentaries-getfactual",
    "name": "Get Factual",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/get-factual.png",
    "s": [
      "LzU6NzByZmM7fSc+KzZjXXUvdi8pPGcvMyM8MiMtOV8zbyAiN2cuKnEheiN9",
      "LzU6NzByZmM7fSc+KzZjXXUvdi8pPGcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKns3JT4BcCwrcCAucTRoYy4wazJlRH8="
    ]
  },
  {
    "id": "documentaries-heritage",
    "name": "Heritage+",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/heritage-plus.png",
    "s": [
      "LzU6NzByZmMsODszJDIlA2kyISEiOz1iKzpmIHRwO1A0NSs1bH54fTt7cDR0bjQGcCR8IXZ/eHVseC8yfW81UHZ1f3R3fXp7aH4oNXJwMwVyc31wc35kKm0tcXtxPWZXaiN+f3JlfXw5KXxvJGtgV39wYSoiJiAqOj89eChsIwk="
    ]
  },
  {
    "id": "documentaries-historywarfarenow",
    "name": "History & Warfare Now",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/history-warfare-now.png",
    "s": [
      "LzU6NzByZmM7fScsIT5kUHUjfTQ0PGcvMyM8MiMtOV8zbyAiN2cBJSw4JiQ8AAFQNScvNSYXByMoYiRlMGc="
    ]
  },
  {
    "id": "documentaries-historyhit",
    "name": "History Hit",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/history-hit.png",
    "s": [
      "LzU6NzByZmMzKDo3JD43UCZsOi4uLSUlMSlkJSQyJUQpJmMyKGUoNjMrPHgkMjdWLm86MWw8OmE6OWQhdHI4A2gxIiY6JCA/K2MlMjYeF3AGAA9qNyEkKTMlJzNoLDdcNDQgIG49ImMvICgvKTYlRWksfTJ7"
    ]
  },
  {
    "id": "documentaries-historytv18hindi",
    "name": "History TV18 Hindi",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/history-tv18.png",
    "s": [
      "LzU6NzByZmMxfXElPDEyWCQgOi4sJmctNC0kNywlM1VpLyszbCo5J3I4P3kNNiVFKDM3GBceeHQABCA4ITYJfxBwdhgOBwtjMDk9JjArZgBoLC80Ny07YjJ/PG4="
    ]
  },
  {
    "id": "documentaries-houseofcrime",
    "name": "House of Crime",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/house-of-crime.png",
    "s": [
      "LzU6NzByZmM8L2QvdyVuCCo0ITItKSV4cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoJmRLf3gjMiw9Jy0zeGYfFBUBHhADCmgLJzw/OgMvFTc2O1QYCABoCyc8PzoDLxU3NjtUGAgAaS57PHQ="
    ]
  },
  {
    "id": "documentaries-infast",
    "name": "InFast",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/infast.png",
    "s": [
      "LzU6NzByZmM+IS5mdWdgAGo1KzUtISc4Oj4nNzE2OV9qLSchJjs9NTMpZCUkMiVEKSYvMm4jLSAmNWc3KD4xWGk1OGgzJCg1MyU6Imo+O1Z3cXZxcmU9KS0iIDgxOiRfJjUnKC1lJSU5KToiPDMzHDQgIzQ2Ji4tKmM5OiQmOlg0NWAqcD1x"
    ]
  },
  {
    "id": "documentaries-intravel",
    "name": "InTravel",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/intravel.png",
    "s": [
      "LzU6NzByZmM+IS5mdWdgAGogIyBzeHF6bi94ZmgtN1oyNSspbj0iYWx9fGRrLzpQPi47MzBmJyMoYig7JDg/HzM3YTcvKTAgNj89eChsIwk="
    ]
  },
  {
    "id": "documentaries-investigationdiscovery",
    "name": "Investigation Discovery",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/id-investigation-discovery-810c402cdf75a057dfe1.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoKCoYKyxnIWw5cQ=="
    ]
  },
  {
    "id": "documentaries-inwild",
    "name": "InWild",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/inwild.png",
    "s": [
      "LzU6NzByZmM+IS5mdWdgAGo1KzUtISc4Oj4nNzE2OV9qKCAwKiQtYSwtJCUwMTFELGw5cjQhKmI+ISgxLHEiR2g1PWomPWQ7bmEnZGovOlA+LSc0N2coITh8eW5zbntFIjMgLi08LD4xLT0/KjF7WCk2JysnZTotMj88OCIqPR43LS8+LyE6OHEheiN9"
    ]
  },
  {
    "id": "documentaries-inwonder",
    "name": "InWonder",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/inwonder.png",
    "s": [
      "LzU6NzByZmM+IS5mdWdgAGo1KzUtISc4Oj4nNzE2OV9qKCAwLCYtKS1hOjcoLCNfICA7anIjf380Yig7JDg/HzM3YTcvKTAgNj89eSQyMQF3eXh2bjwsPjElJyIgLThQMyghKW4hJzswIi0zN3IlUCoyOykkKTxjLyAoLyk2JUVpLH0yew=="
    ]
  },
  {
    "id": "documentaries-lawcrime",
    "name": "Law & Crime",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/law-and-crime-f698aa08fe.png",
    "s": [
      "LzU6NzByZmM+YSoyK3E9XSg2KjM1ZiojMmMlPzM6ZR4rIDkYdHp5PHAvISMrNCUfKnI7fw=="
    ]
  },
  {
    "id": "documentaries-lovenature",
    "name": "Love Nature",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/love-nature.png",
    "s": [
      "LzU6NzByZmMyOSQ0JDZ7VCMmK2kwJSg+KzwlNzwrIB8uL2ELLD4sAj44PCQgcD9fIyQ2aS57PHQ="
    ]
  },
  {
    "id": "documentaries-lovetheplanet",
    "name": "Love the Planet",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/love-the-planet.png",
    "s": [
      "LzU6NzByZmM+IS5mdGdkAGotITEmPD8vNy0nOCAzJRwrLjgiNyAsPDMtJzMxKj1CJiw9Mi0vZD8+ITojKzgjWmogPigzP2ctMi0uP2srIB4zMmMiNmU+fXIie3k1MzdIKyg9M2wpJCtvfXFkdHI6XjEkOjEgICgiMSklJWgzOUciNSYiMyQoIjo4PD02PjtCMi8pajApJD8qIi4jLnAmXSY4Ii4wPGchbDlx"
    ]
  },
  {
    "id": "documentaries-mysteriesxplored",
    "name": "Mysteries Xplored",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mysteries-xplored.png",
    "s": [
      "LzU6NzByZmM7Ozgscz49ViJxJysiZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkCcHN8JHV4KHRueSpnfGYyCCRxKyFwfip5PXt6MiRpblBxcyx3eix4YzwvZDoya25FLXQ8IHU8fSpwOnh5JDo4VDM2ITUoOxYhJj89Mzc2M0I/MSIoMS0tE25jOjcoLCNfICkrJictJygAOTp5KT4iVDQ1YSoiISdjNyA6eTUzN0grKD0zbSV6OWc="
    ]
  },
  {
    "id": "documentaries-mythbusters",
    "name": "Mythbusters",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mythbusters.png",
    "s": [
      "LzU6NzByZmM7fSoxI28mRTU3ejNxemcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKns9KTlBJjMvKCcvKjtmYwQvMTc0RDQ1KzUwFw4OcSF6I30="
    ]
  },
  {
    "id": "documentaries-naturetime",
    "name": "Nature Time",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/naturetime.png",
    "s": [
      "LzU6NzByZmM9LSQjNj57XyY1OzUmPCAhOmEsOyA+e1QpJmM1IiM8ODoiZzcoPjFYaTU4aDMkKDUzJToiazJlRH8="
    ]
  },
  {
    "id": "documentaries-outersphere",
    "name": "OuterSphere",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/outersphere.png",
    "s": [
      "LzU6NzByZmM7fyZjfGw7S3YmIj97LGcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnt0PDcHNSB4dHZwL3krYwYjMTokYjcpKzUmFxwfcSF6I30="
    ]
  },
  {
    "id": "documentaries-pbsarts",
    "name": "PBS Arts",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pbs-arts.png",
    "s": [
      "LzU6NzByZmM7fz9uMDw+Wih5diAuIWcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnt8a2UEITE6JDUsLCglYxkUFh4EZRgGDGkuezx0"
    ]
  },
  {
    "id": "documentaries-realwild",
    "name": "Real Wild",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/real-wild.png",
    "s": [
      "LzU6NzByZmM+IS5mdWtkB2otJzM3JCwoMDg6IjA7P15qMysmLz8gIDthPTUpcjBLNCh/aSIlKCs2Yj0gai86UD4tJzQ3ZyghOHx5Yndpe10uNTorJiwmOCw4PDIsMHtDIiAiMCokLWErLyV5NTM3SCsoPTNtJXo5Zw==",
      "LzU6NzByZmM8KCd7MDpnHDczISNtPDo6bWIoOyQ4Px8zN2ErKiYsLS1jKDsib2YFdXdjKyo8PSA6KCYiNisjVS4uYzUmKSU7NiAtezE8Oh43LS8+LyE6OHEheiN9"
    ]
  },
  {
    "id": "documentaries-safaritv",
    "name": "Safari TV",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/safari-tv.png",
    "s": [
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcHh4ZmoyN0IzJDxpLns8dA==",
      "LzU6NzByZmMyOSQidWt4RSYvKSg3PmclMWMkZ30+J10MdR0GBQkbBQsaZj8rOzNJaSx9Mns="
    ]
  },
  {
    "id": "documentaries-stingraynaturescape",
    "name": "Stingray Naturescape",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/stingray-naturescape.png",
    "s": [
      "LzU6NzByZmMzIz0jNnElRS4vKTUiMWcvMCFmOyQxP1ciMjpoLSk9OS0pOjUkLzMcJnF+dG4lJiIrPiw3KXAlUCoyOykkPD88Mzk6eSg+JUUiM2AqcD1x"
    ]
  },
  {
    "id": "documentaries-travelxpenglish",
    "name": "Travelxp English",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/travel-xp.png",
    "s": [
      "LzU6NzByZmMrPiggIDMuQWo1PCY1LSU0L2F4eyAqeEMmKjszJiZnOyo+JXgxKXlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "documentaries-truecrimeuk",
    "name": "True Crime UK",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/true-crime-uk.png",
    "s": [
      "LzU6NzByZmM9eio1JGtjBWk2OzUvZiojMmMkNzYrM0NoJ31xJ3p8KWgpfGQjbjRQfyV5InZ+LC5neXA1c2xgBHFyfHZ3Lnx4bmMcZAMrNQIRNBQ+ciYQIGYZKjgTMwcCDTEsEBUeGn4FNStkdBsHXQkSFBAFOygUDXkRZi0SA0ZoMSImOiQgPytiJGUwZ2lQIzJgMDY6JRM8JCg4Kzo6DHZwe3ZlKS0/cTs8JCkAOFAqJHMTMT0sDy0lJDMQFDBDKCwNBRAaLC0zJT0vYz4yQmkiITczKXR8eS0tJWsvJVgjfGtwARgaBRtpfhJjPjJCaTUvNSQtPSMvOHRzch0CcBUGCxMMGB1paAhvNyEseFA3MREjLCUoJTFxbGEHHgZhGAUBCgIBB2loCG83ISx4UDcxESkiJSxxensLFxUPCX8GDAtidAxvLTs/ZzUqMSVUKTVzYnQKHQ8AHx0EDBERFHAF"
    ]
  },
  {
    "id": "documentaries-unsolvedmysteries",
    "name": "Unsolved Mysteries",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/unsolved-mysteries-us.png",
    "s": [
      "LzU6NzByZmM7f3gsfGkkVTUsOSEwOGcvMyM8MiMtOV8zbyAiN2ckLSw4LCRrMmVEfw=="
    ]
  },
  {
    "id": "documentaries-wheelworld",
    "name": "Wheel World",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wheel-world.png",
    "s": [
      "LzU6NzByZmM8L2Q/LGhjCH44OT4qMCgvcS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoNj8Gcnh3PjQxIDQ+L2YfFBUBHhADCmgUICwpMxsmJCk7CXgJbhkvJi0lGzA+JTIaFhgfKnI7fw=="
    ]
  },
  {
    "id": "documentaries-wildflixhindi",
    "name": "Wild Flix Hindi",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wild-flix-hindi.png",
    "s": [
      "LzU6NzByZmM8L2QnIi0uVjd0f3F3fSU7cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoLjFDPyY+cnJ+fXkzO2YfFBUBHhADCmgUISUoGSAgLhoWGB4QKCIjBSQgNAAFB3gobCMJ"
    ]
  },
  {
    "id": "documentaries-wildplanet",
    "name": "Wild Planet",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wild-planet.png",
    "s": [
      "LzU6NzByZmM7fSFuMjc+RSB0O3AsJWcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnt2KmVSIi44MnY8ITppYx4/KTsGXSYvKzMcDwtiMn88bg=="
    ]
  },
  {
    "id": "documentaries-wildtv",
    "name": "Wild TV",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wild-tv.png",
    "s": [
      "LzU6NzByZmM7KiElJDcmUHN0JSxxZiogMDktMDcwOEVpLyszbDsqJDooPDogLXlCJCkrIzYkLAE+Pz0zN3BiBnFvI3Q2cA=="
    ]
  },
  {
    "id": "documentaries-wildearth",
    "name": "WildEarth",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/wildearth.png",
    "s": [
      "LzU6NzByZmMoJSUyID4kRS9sPismMGctMi0uP2srIB4qID0zJjobfW90eSZrMmVEfw==",
      "LzU6NzByZmMoJSUyID4kRS9sPismMGctMi0uP2srIB4qID0zJjpnIWw5cQ=="
    ]
  },
  {
    "id": "documentaries-witnesstojustice",
    "name": "Witness to Justice",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/witness-to-justice.png",
    "s": [
      "LzU6NzByZmM7ND46ISwgCSElNC4oZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkCcHN8JHV4KHRueSpnfGYyCCRxKyFwfip5PXt6MiRpblBxcyx3eix4YzwvZDp3OywDJnYjIzUlMy9wOnh5JDo4VDM2ITUoOxY7NjgnMzYsIl4tND0zKissE25jOjcoLCNfICkrJictJygAOTp5KT4iVDQ1YSoiISdjNyA6eTUzN0grKD0zbSV6OWc="
    ]
  },
  {
    "id": "documentaries-worldwartv",
    "name": "World War TV",
    "category": "documentaries",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/world-war-tv.png",
    "s": [
      "LzU6NzByZmM+KSczMSg5QywyYzAsOiUoKC07IjNyJFAsNDoiLWYoIT4rIHgxKXlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "kids-adntv",
    "name": "ADN TV+",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/adn-tv.png",
    "s": [
      "LzU6NzByZmM7fythdj1lBSh2LTEoOWcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnsiJWRCIDA0N3N/fyc5YygyK3E7AjJ5"
    ]
  },
  {
    "id": "kids-afarintv",
    "name": "Afarin TV",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/afarin-tv.png",
    "s": [
      "LzU6NzByZmNpeS9nczlmVyMnLXJyZjo4LSkoOykwNVppLyszbCkvLS0lJwITcDpYMSQ9MzEtKCFwPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "kids-babysharktv",
    "name": "Baby Shark TV",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/baby-shark-tv.png",
    "s": [
      "LzU6NzByZmMxKT4/ITw5HCUgLD4wICg+NDg/e3RyM0RpMy8sNjwsInE7PCQpcSJHaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "kids-babyfirst",
    "name": "BabyFirst",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/babyfirst-9844e5635e.png",
    "s": [
      "LzU6NzByZmM8KCd4Iz4lRWkrOTdtOyw+KSUqMzZwIABoIiYmLSYsIHB9FjwHaW8FdwQnGBc+IToWBA0aajI3Xy4nKzQ3ZiR/KnQ="
    ]
  },
  {
    "id": "kids-barbieandfriends",
    "name": "Barbie and Friends",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/barbie-and-friends-0972d84e282c55e37f2a.png",
    "s": [
      "LzU6NzByZmM7fTEnITEhSHYjIXd2LmcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnsvN2deK3d4ciR7KCE4Yys3Nz14XHQ0dg=="
    ]
  },
  {
    "id": "kids-clanrtve",
    "name": "Clan (RTVE)",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/clan-adcd13d9a5.png",
    "s": [
      "LzU6NzByZmMzKyx7KTg6UHVvITM3LTstKSU6PyoxeFIoLGErJC1mIDgvJTdqMzFSKyBgKnA9cQ=="
    ]
  },
  {
    "id": "kids-discoverykids",
    "name": "Discovery Kids",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/discovery-kids-latin-america-387f33e092.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoJSc0ICc/KS01Fj0sOyUfKnI7fw=="
    ]
  },
  {
    "id": "kids-ducktv",
    "name": "Duck TV",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/duck-tv.png",
    "s": [
      "LzU6NzByZmM7eiU9dG80WiMmKCYmZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkCcHN8JHV4KHRueSpnfGYyCCRxKyFwfip5PXt6MiRpblBxcyx3eix4YzwvZDh1LCJcMTY2KjAufC9wPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "kids-durontotv",
    "name": "Duronto TV",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/duronto-tv-2b3c7dd202.png",
    "s": [
      "LzU6NzByZmMrOjozK2p4UD4vLyg3PGcvMCFmYD0mDAIJdSEPNXoCDhUoC2ASayYeLi8qIjtmLyEveGc7dipu",
      "LzU6NzByZmMzJT8zMSl4Qi8gIygtZSotPSAseCs6Igt/dXp0bAw8PjAiPTlqNjhVIjlgKnA9cQ=="
    ]
  },
  {
    "id": "kids-ebskids",
    "name": "EBS Kids",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ebs-kids-809da46df2.png",
    "s": [
      "LzU6NzByZmM6Ljo5Kz4/Q2kkLDRtKyZiND5mMycsI1cmLCcrOjgqYzktJD8pJiZSdixhNy8pMCA2Pz14KGwjCQ=="
    ]
  },
  {
    "id": "kids-epickids",
    "name": "Epic Kids",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/epic-kids-digital.png",
    "s": [
      "LzU6NzByZmM8L2QifTMnVHYud34zOzM5cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoK25dNiR/KHpxOT8lOWYmKT4vXS4yOmkuezx0"
    ]
  },
  {
    "id": "kids-greengoldtv",
    "name": "Green Gold TV",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/green-gold-tv.png",
    "s": [
      "LzU6NzByZmM8L2QlPy07QDE0dj0oL3h6cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoLCxDKjA4MnsyIituemYxNzozXyAuIiNsOz0+Oi0keSItOFYrJWE3LykwIDY/PXgobCMJ"
    ]
  },
  {
    "id": "kids-gulligirl",
    "name": "Gulli Girl",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/gulli-girl-674a675ea3.png",
    "s": [
      "LzU6NzByZmMsODszJDJuHyQoICIxKSQtcTkzeXRrYgRoNTwmICM6YSl9KGdqMjlfKG8jdDZw"
    ]
  },
  {
    "id": "kids-kartoonchannel",
    "name": "Kartoon Channel!",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kartoon-channel.png",
    "s": [
      "LzU6NzByZmM+IS5mdG9hB2otJyArPCclMSsgODE6JF9qKi81NycmIjwkKDgrOjocNCAjNDYmLiIlYT1uJzMjHyYsLyAqZj06cDg6eyAqe0Z2bCB1bDglLSYgICUxcDdcIHF/d3R+ZCA2KyEiKzY4Vi4vOiIxJmQnPj49OSoxNVkmLyAiL2U6LTI/PDgiMSweNy0vPi8hOjhxIXojfQ==",
      "LzU6NzByZmM7fjNmPCw3ByMmNi8vK2cvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnskNS5IPnU3JiorfyIuYyI1LT44HypyO38="
    ]
  },
  {
    "id": "kids-kika",
    "name": "KiKA",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/kika-de.png",
    "s": [
      "LzU6NzByZmM7LTo+cXE3XzMoJWkwI2YgNjoseTE6JUUYKicsIhc9JSUpJ3k1MzdIKyg9M20lejln"
    ]
  },
  {
    "id": "kids-legochannel",
    "name": "Lego Channel",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/lego-channel-1080p.png",
    "s": [
      "LzU6NzByZmM7ID0/ND05SS02fHYnZiogMDktMDcwOEVpLyszbCEnKDo0Zzt2Km4="
    ]
  },
  {
    "id": "kids-loolookidstv",
    "name": "LooLoo Kids TV",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/looloo-kids-tv-db6956ffa1f60c1b4d8b.png",
    "s": [
      "LzU6NzByZmM+IS5md2hjBmogIyBzen55aC96ezc+PUQzJCBqJy1kem5/fHg1MzdIKDQ6NG0mJjtxLSQ3IjZ4RTFuPisiMSUlLDhmNyg4ZgNwdHlqLycmIDAjIj8hLHtdKyoqIiUpOjhyPig9MCszXyMkYTcvKTAgNj89eChsIwk="
    ]
  },
  {
    "id": "kids-matteljr",
    "name": "Mattel Jr",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mattel-jr-fbdeef4fd77c18e5f64e.png",
    "s": [
      "LzU6NzByZmM7L38gc2thQTAzPnB6ZiogMDktMDcwOEVpLyszbCUoODU+Zzt2Km4="
    ]
  },
  {
    "id": "kids-mbc3usa",
    "name": "MBC 3 USA",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mbc-3-usa.png",
    "s": [
      "LzU6NzByZmMsJC17IjwmHCsoOCJtLS0rOiIsLjE8Ml9pLyszbCQgOjpjKz8xMjlHLi9jKiErZH9yOTo3amoyBH9zeHIicH9+Pnh+YCE8YVd+dnh+dyktKD15LTMhcD9fIyQ2aS57PHQ="
    ]
  },
  {
    "id": "kids-metvtoons",
    "name": "MeTV Toons",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/me-tv-toons-us.png",
    "s": [
      "LzU6NzByZmMsPmQ6LCkzHDAkJyAmJHhiPicoOyQ2LFQjbyAiN2cmOStjP2dqbzIAIyModXotf3g6eH40JmZvAHB4eCQgen0qPSkrb3JwP18jJDYYcWYkfyp0"
    ]
  },
  {
    "id": "kids-minimaxpakistan",
    "name": "Minimax (Pakistan)",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/minimax-pakistan-a7981ff0af.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4ZjIsLDVaLiU9anJ9fmFuYzk6JCY6WDQ1YCpwPXE="
    ]
  },
  {
    "id": "kids-moonbugkids",
    "name": "Moonbug Kids",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/moonbug-kids.png",
    "s": [
      "LzU6NzByZmMrOjozK2l4UD4vLyg3PGcvMCFmGyowOFMyJgUuJztmJTEoLC5rMmVEfw=="
    ]
  },
  {
    "id": "kids-mrbeananimated",
    "name": "Mr Bean Animated",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/mr-bean-animated.png",
    "s": [
      "LzU6NzByZmM+IS5mdWlkBmogIyBzeH9+aC97b2gtN1oyNSspbiE9YWx1cW9rLzpQPi47MzBmJyMoYig7JDg/HzM3YTcvKTAgNj89eSQyMQF3d3xwbiooIjYmKC8jPiVFaiw8JSYpJyUrLyp7Nz49RDMkIC43ZzkgPjUlPzYreFx0NHY="
    ]
  },
  {
    "id": "kids-nickjr",
    "name": "Nick Jr",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/nick-jr.png",
    "s": [
      "LzU6NzByZmMsODszJDI/XyBvISktLT0kMWIqOShwGHgEChENEWc5ID41JT82K3hcdDR2"
    ]
  },
  {
    "id": "kids-pbskids",
    "name": "PBS Kids",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pbs-kids.png",
    "s": [
      "LzU6NzByZmMzJT8zNiskVCYsYDchOyIlOz9nOTc4eV4yNWExcmd4eGp8fjJ8bGdTJSR6fyJ+cH5neyxifWpmVHJyenNwK2YpLDhnO3Yqbg=="
    ]
  },
  {
    "id": "kids-pogo",
    "name": "Pogo",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pogo-576p.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMSEgLBc6KHEheiN9"
    ]
  },
  {
    "id": "kids-pop",
    "name": "POP",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/pop.png",
    "s": [
      "LzU6NzByZmM+IS5mdGhjAmovLzUxKT0lKSksODE6JEVqMSE3KCEtP3I/KDs2KjhWMipjPikiICBxLSQ3IjZ4RTFuOjRuLTxhKH1kOHdwJl0mOCIuMDxmLTIreWdyamUcKSA8NSI8IDo6KSciIC0iHDcuPiwqLDphLC0kJTAxMUQsbj4rIjElJSw4Zzt2Km4="
    ]
  },
  {
    "id": "kids-powerkidskartoonchannel",
    "name": "Powerkids Kartoon Channel",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/powerkids-kartoon-channel.png",
    "s": [
      "LzU6NzByZmM8L2Q8dy4kXCMtKXI6fyUrcS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoNWRANSwqKyR9MHszK2YmKigzQywoKjRtJXo5Zw=="
    ]
  },
  {
    "id": "kids-rongeentv",
    "name": "Rongeen TV",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/rongeen-tv.png",
    "s": [
      "LzU6NzByZmMsKTsgIC14RS8kIiIkIT08LSNnPytwJF4pJisiLTw/Yy0jJzEgOjhFMW46NSIrIj9yOng3dHA7XikuYCpwPXE=",
      "LzU6NzByZmMsKTsgIC14RS8kIiIkIT08LSNnPytwJF4pJisiLTw/Yy0jJzEgOjhFMW4nKSctMWIyfzxu",
      "LzU6NzByZmM5OCh4IDQiR2koIGgvIT8pcH55ZGoyN0IzJDxpLns8dA=="
    ]
  },
  {
    "id": "kids-sonyyay",
    "name": "Sony Yay!",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sony-yay.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMiEpOhcwLSYTLW4zL2RJKnY/JHImPnklYiRlMGc="
    ]
  },
  {
    "id": "kids-spacetoonarabic",
    "name": "Spacetoon Arabic",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/verified-spacetoon-arabic-576p-b1f9a1996f.png",
    "s": [
      "LzU6NzByZmMzJT8zaCo3VGovKz83Zjo8Pi8sIiowOFYoby0oLmcaGAABDBgEABh0HxVhLy87Zj5mPHs+LzYmXDBzJSttJXo5Zw=="
    ]
  },
  {
    "id": "kids-supersimplesongs",
    "name": "Super Simple Songs",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/super-simple-songs-1080p-f39abf3ffc.png",
    "s": [
      "LzU6NzByZmM1LSclKjF7QjIxKzUwISQ8Myk6OSs4JRx2bDs0bTomJypiPiM3M3hFMW4+KyIxJSUsOGc7dipu"
    ]
  },
  {
    "id": "kids-super",
    "name": "Super!",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/super-bd0192dc15.png",
    "s": [
      "LzU6NzByZmNrdXw1cD5uBCN4fnB3Lnt1Pi8vMCA+M1B+JH51cn0sLnEhOiAhMXhfIjVhNDY4LD5wPzwmIC0JXCYoIGgwPTkpLRMkNywxCVklIzoxbDglLSYgICUxcTsCMnk="
    ]
  },
  {
    "id": "kids-teletubbies",
    "name": "Teletubbies",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/teletubbies.png",
    "s": [
      "LzU6NzByZmM7OnE6Ni0yCSEkLTB6ZiogMDktMDcwOEVpLyszbD54YzItOiIgLXkCcHN8JHV4KHRueSpnfGYyCCRxKyFwfip5PXt6MiRpblBxcyx3eix4YzwvZDIuMyUGcyYqNyx/O3xwISglMTokHypyO38="
    ]
  },
  {
    "id": "kids-thejunglebook",
    "name": "The Jungle Book",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/verified-the-jungle-book-1080p-7ab3a6112f.png",
    "s": [
      "LzU6NzByZmM8L2RiJzc/BCgyLyUmIip1cS0iNyg+P0siJWApJjxmOm5jJDc2KzNDaHJ5dXErf3w+dHhjJm5vCCN4LXcmLnp6PHkrYXY7Nwd/IHh1IXhwKG5jKjVoazRZLnQhNCIqLCY8dWY8MDExXSIjISgoZiR/KnQ="
    ]
  },
  {
    "id": "kids-tiji",
    "name": "TiJi",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tiji-7b36cffacd.png",
    "s": [
      "LzU6NzByZmMsODszJDJuHyQoICIxKSQtcTkzeXRrYgBoNTwmICM6YSl9KGdqMjlfKG8jdDZw"
    ]
  },
  {
    "id": "kids-tinypop",
    "name": "Tiny Pop",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tiny-pop.png",
    "s": [
      "LzU6NzByZmM+IS5mdGhjAmovLzUxKT0lKSksODE6JEVqNScpOjgmPHI/KDs2KjhWMipjLzU+K3txLSQ3IjZ4RTFuOjRuLTxhKH1kOHdwJl0mOCIuMDxmLTIreWdyamUcKSA8NSI8IDo6KSciIC0iHDMoID4zJzlhLC0kJTAxMUQsbj4rIjElJSw4Zzt2Km4="
    ]
  },
  {
    "id": "kids-toongoggles",
    "name": "Toon Goggles",
    "category": "kids",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/toon-goggles.png",
    "s": [
      "LzU6NzByZmM7fSwxd2suQzQnPHEoPmcvMyM8MiMtOV8zbyAiN2c/fXAhKCUxOiQedHZ8dSB+eS1nfXw1dGZvVX4ifiIle38vai5+ZSE+YAkmd3wlc3EtfXAvKnsnazQAJTs2LDd5PDYwYTkkKjt5RSBuOiBsPC5iMn88bg=="
    ]
  },
  {
    "id": "pakistani-8xm",
    "name": "8XM",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/8xm.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4Zm4dEnsAdHBhNy8pMCA2Pz14KGwjCQ=="
    ]
  },
  {
    "id": "pakistani-aplus",
    "name": "A Plus",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/a-plus.png",
    "s": [
      "LzU6NzByZmM8KCdiazI8RCkuISltPD92Z3xxYWosIkMiICMzJjs9Y259cRtqPD5EKSo9aS57PHQ="
    ]
  },
  {
    "id": "pakistani-arydigital",
    "name": "Ary Digital",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/arydigital.png",
    "s": [
      "LzU6NzByZmM8KCdiazI8RCkuISltPD92Z3xxYWosIkMiICMzJjs9Y2d4BHkmNyNfLDJgKnA9cQ=="
    ]
  },
  {
    "id": "pakistani-avtkhyber",
    "name": "AVT Khyber",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/avt-khyber.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4ZhcTCx1ZPiMrNW55eHhwPCU3PDM/QjNvI3Q2cA=="
    ]
  },
  {
    "id": "pakistani-bolentertainment",
    "name": "Bol Entertainment",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bol-entertainment.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4ZhUtPjhfIi17anJ9cGFrYzk6JCY6WDQ1YCpwPXE="
    ]
  },
  {
    "id": "pakistani-falaktv",
    "name": "Falak TV",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/falak-tv.png",
    "s": [
      "LzU6NzByZmM5LSU3LnEkQjNvLyJsIScoOjRnO3Yqbg=="
    ]
  },
  {
    "id": "pakistani-humsitaray",
    "name": "HUM Sitaray",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hum-sitaray.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoKTsqHDsgOD4+KC9rMmVEfw==",
      "LzU6NzByZmM1eicwMDgjWiQtYCAzKy0icSIsImorP10iHnxoLik6ODo+Zzt2Km4="
    ]
  },
  {
    "id": "pakistani-humtv",
    "name": "Hum TV",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hum-tv.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoKTsqHDw/YjJ/PG4=",
      "LzU6NzByZmM1eicwMDgjWiQtYCAzKy0icSIsImorP10iHn1oLik6ODo+Zzt2Km4=",
      "LzU6NzByZmM8KCdiazI8RCkuISltPD92Z3xxYWosIkMiICMzJjs9Y2d+BHkmNyNfLDJgKnA9cQ=="
    ]
  },
  {
    "id": "pakistani-jalwatv",
    "name": "Jalwa TV",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/jalwa-tv.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4ZhwkMyFQExdjdnB9ZiA2Oix5dGxjfGgiJjItIzpiMn88bg==",
      "LzU6NzByZmM8KCdiazI8RCkuISltPD92Z3xxYWosIkMiICMzJjs9Y25/fBtqPD5EKSo9aS57PHQ="
    ]
  },
  {
    "id": "pakistani-joomusic",
    "name": "Joo Music",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/joo-music.png",
    "s": [
      "LzU6NzByZmMzJT8zJjs4HysoOCJxfH4/Kz4sNyhxNV4qbiQoLCU8PzYvZiIzcCZdJjgiLjA8ZyFsOXE="
    ]
  },
  {
    "id": "pakistani-ktntv",
    "name": "KTN TV",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ktn-tv-811221a8174dfa2fb737.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4Zh0REXsAc3hhNy8pMCA2Pz14KGwjCQ=="
    ]
  },
  {
    "id": "pakistani-seetv",
    "name": "See TV",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/see-tv.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4ZgUgOgJnanB7cWw4JS0mICAlMXE7AjJ5"
    ]
  },
  {
    "id": "pakistani-wasebtv",
    "name": "Waseb TV",
    "category": "pakistani",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/waseb-tv.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4ZgEEDBNzanB9d2w4JS0mICAlMXE7AjJ5"
    ]
  },
  {
    "id": "religious-ahlulbayttv",
    "name": "Ahlulbayt TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/ahlulbayttv.png",
    "s": [
      "LzU6NzByZmM8KHhvfXE3Xz4yOjUmKSRiKidzbnVnZB4vLT1oIio9OmwiLnl0AGQeLi8qIjtmJH8qdA=="
    ]
  },
  {
    "id": "religious-alistiqama",
    "name": "Al Istiqama",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/al-istiqama.png",
    "s": [
      "LzU6NzByZmM1ISp7KTYgVGkkPCQnJmciOjhmNyk2JUUuMC8qImcoIDY/PT80PjtQaSx9Mns="
    ]
  },
  {
    "id": "religious-alqamar",
    "name": "Al Qamar",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/al-qamar.png",
    "s": [
      "LzU6NzByZmMsODszJDIzQ3RvPjUmJSAjcSAgOC5wN102ICMmMWc5ID41JT82K3hcdDR2"
    ]
  },
  {
    "id": "religious-alquranalkareemtv",
    "name": "Al Quran Al Kareem TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/al-quran-al-kareem-tv.png",
    "s": [
      "LzU6NzByZmM8KCd7IjM5UyIiLzQ3ZignPiEoPz86Mh8pJDpoLyE/KXApLSVqLDdEIygRNjY6KCJwJCUlGi05WjJuJyknLTFiMn88bg=="
    ]
  },
  {
    "id": "religious-alsunnahalnabawiyah",
    "name": "Al Sunnah Al Nabawiyah",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/sunnah-tv.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDtQIyggJm07PT46LSR5MS03UiwyYzFyKXhjMiMnOWsyZUR/"
    ]
  },
  {
    "id": "religious-alwafatarimtv",
    "name": "Al Wafa Tarim TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/al-wafa-tarim-tv-1751aa129e150565dedc.png",
    "s": [
      "LzU6NzByZmM+ISQzITY3HzQoLzVtPTpjPiEkMyE2Nx4rKDgibDglLSYgICUxcTsCMnk="
    ]
  },
  {
    "id": "religious-alatabaalalawiyaqurantv",
    "name": "Al-Ataba Al-Alawiya Quran TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/al-ataba-al-alawiya-quran-tv-aed574e01676be422f78.png",
    "s": [
      "LzU6NzByZmM0OD86LCkzHygvIi4tLWY/Kz4sNyhwPl00bi0vcmYkfyp0"
    ]
  },
  {
    "id": "religious-amozhgarytv",
    "name": "Amozhgary TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/amozhgary-tv-7ce77ef6727231d4a13b.png",
    "s": [
      "LzU6NzByZmM+PDl7KTYgVGkuPCBsJCA6OmN6ZHNnZQJzI2EuLSwsNHEheiN9"
    ]
  },
  {
    "id": "religious-aryqtv",
    "name": "ARY QTV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/ary-q-tv.png",
    "s": [
      "LzU6NzByZmM+PjAnMSk7HyYzNz0iOGcvMCFmIHRwZgB/cismcSl5KToveTR9OjIEfnV/JnBwKy9oemZmdGdlVCZzL3MmfH58PXQsMnA+NwUjdnd0d31+Yx4eEAcRCR4DcXURdnNweTxxIXojfQ==",
      "LzU6NzByZmM+PjAnMSk7HyYzNz0iOGcvMCFmIHRwZgB/cismcSl5KToveTR9OjIEfnV/JnBwKy9oemZmdGdlVCZzL3MmfH58PXQsMnA+NwUjdnd0d31+Yx4eEAcRCR4DcXURcHF4OWIyfzxu"
    ]
  },
  {
    "id": "religious-azantv",
    "name": "Azan TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/azan-tv-15e8ac79.png",
    "s": [
      "LzU6NzByZmM7Lio3Kz4yUGkyISkiOistMSslNzEpeFIoLGEmOSknOCljKCIzcD9fIyQ2aS57PHQ=",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cDdLJi86MW07PT46LSR5MS03UiwyYzFyKXhjMiMnOWsyZUR/"
    ]
  },
  {
    "id": "religious-bahrainquran",
    "name": "Bahrain Quran",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/bahrain-quran.png",
    "s": [
      "LzU6NzByZmNqL340c2dlAHFzd3NwZjo4LSkoOykwNVppLyszbCQgOjpjJzE3L2xTJik8JiomODktLScJJDM6HjctLz4vITo4cSF6I30="
    ]
  },
  {
    "id": "religious-channelwin",
    "name": "Channel WIN",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/channel-win.png",
    "s": [
      "LzU6NzByZmM8KCd4NjI3QzMyOjUmKSRiKSUtMypwJVwmMzo0NzosLTJhPCVqPD5QKS8rKzQhJyA2Oix5Jjc3XykkIjAqJiUlKSlmJik+L10uMjppLns8dA=="
    ]
  },
  {
    "id": "religious-deentv",
    "name": "Deen TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/deen-tv-576p.png",
    "s": [
      "LzU6NzByZmMrOjozK2x4UD4vLyg3PGcvMCFmAg88OGsQchtoKiYtKSdiJGUwZw==",
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYgNjoseyotMVgpbioiJiY9OnE/PSQgPjseNy0vPi8hOjhxIXojfQ==",
      "LzU6NzByZmM8KHhvfXE3Xz4yOjUmKSRiKidzb3VmZB4uMC83M2ctf2wiPSBqLzpQPi0nNDdmJH8qdA=="
    ]
  },
  {
    "id": "religious-emanchannel",
    "name": "Eman Channel",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/eman-tv-482a6c2567.png",
    "s": [
      "LzU6NzByZmM8KHhvfXE3Xz4yOjUmKSRiKidzb3VmZB4wJCxoJiUnJDs7LDRqPD5EKSo9aS57PHQ="
    ]
  },
  {
    "id": "religious-eslahtv",
    "name": "Eslah TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/eslah-tv-3e0843c21c45f06815df.png",
    "s": [
      "LzU6NzByZmM6PyU3LSsgWSsyYDAtO2cgNjoseS0zJR40NTwiIiVnIWw5cQ=="
    ]
  },
  {
    "id": "religious-haditv1",
    "name": "Hadi TV 1",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/hadi-tv-1-38c0fcb267a0bae57a0e.png",
    "s": [
      "LzU6NzByZmM9OSo+JC0zQjNvNCI2OyooMXt7Yms8OVxoLSx3bAB4YzYiLTM9cTsCMnk="
    ]
  },
  {
    "id": "religious-hudatv",
    "name": "Huda TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/international/hudatv.png",
    "s": [
      "LzU6NzByZmM8KCd4JzolRTUkLyptISZ2bnV6YHVwM10hIDwocmcsIDktOzl0cTsCMnk="
    ]
  },
  {
    "id": "religious-iplustv",
    "name": "iPlus TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/iplus-tv-8ceffb5eb0082526bdac.png",
    "s": [
      "LzU6NzByZmNqKC1lfGdnCHNxKCYiZjo4LSkoOykwNVppLyszbCE5ICo/PSBqNiZdMjI6MWwrITkxJyU/NisJRnZ1enJye3t5aXlnO3Yqbg=="
    ]
  },
  {
    "id": "religious-iqrabangla",
    "name": "Iqra Bangla",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/iqra-bangla.png",
    "s": [
      "LzU6NzByZmM+PDl4Kzw3QyJvIi41LWYvbBowMigJL2l/Ez4lBh1wATZ0MRg8Zy98AwR+AAoMHHoNKzMHcxECcCAlCygiLQ82PQpwZBwILngdFQF3FngsNhF9ACwIJjBHJAYYChkNAw8LCQ8BIAkYAhcVASonDjotCB49NxJqZ1AuESYpExwAfnAlOCQkPTdfIC0vMzUnLyo2Lyx4NiskVCYsYSsqPixhMD4uPytwP0A1ICwmLS8lLSs6JjAjNjVUaTI6NSYpJGM8JDw4Lix4XHQ0dg==",
      "LzU6NzByZmM8KHhvfXE3Xz4yOjUmKSRiKidzb3VmZB4uMC83M2cgPWp/JTdqPD5EKSo9aS57PHQ="
    ]
  },
  {
    "id": "religious-iqraatv",
    "name": "Iqraa TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/iqraa-tv.png",
    "s": [
      "LzU6NzByZmMvICgvKTYlRWknLzQ3PD8vOyJnNSoyeUErbiorKDk+fTk4PCAwKixaJCN6NzssKitwBTgkJD4wUDQ1OjFyZzkgPjUlPzYreFx0NHY="
    ]
  },
  {
    "id": "religious-islamchannelbangla",
    "name": "Islam Channel Bangla",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/islam-channel-bangla.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cD9CKyAjJCsqKCI4ICh4NiskVCYsYTMxKSonLGE/ZyRueVwoLyFpLns8dA=="
    ]
  },
  {
    "id": "religious-islamtv",
    "name": "Islam TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/islam-tv.png",
    "s": [
      "LzU6NzByZmMrOjozK254UD4vLyg3PGcvMCFmNAdsFwQjOD9oKiYtKSdiJGUwZw=="
    ]
  },
  {
    "id": "religious-islamictv",
    "name": "Islamic TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/islamic-tv.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoKD0rIiUgLwA4P3gobCMJ",
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cD9CKyAjLiA8Py47YjoiNzo3XGgoICMmMGchbDlx"
    ]
  },
  {
    "id": "religious-madanitv",
    "name": "Madani TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/madani-tv.png",
    "s": [
      "LzU6NzByZmMrOjozK2x4UD4vLyg3PGcvMCFmLHdrJ300MBhoKiYtKSdiJGUwZw=="
    ]
  },
  {
    "id": "religious-makkahtv",
    "name": "Makkah TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/makkah-tv.png",
    "s": [
      "LzU6NzByZmMyKS0/JG14QjMzKyYuKjsjKyQsJDZxNV4qe39+cH5mdG5+e3l9bmQDaCImMi0jJSUsOBYhdG1iBn90end0f2chbDlx",
      "LzU6NzByZmMyKS0/JG14QjMzKyYuKjsjKyQsJDZxNV4qe39+cH5mdG5+e3l9bmQDaDEiJjokID8rYiRlMGc="
    ]
  },
  {
    "id": "religious-medinalive",
    "name": "Medina Live",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/medina-live.png",
    "s": [
      "LzU6NzByZmM8KCd7IjM5UyIiLzQ3ZignPiEoPz86Mh8pJDpoLyE/KXApLSVqLDdEIygRNDYmJy03YyE6NgAkXiw0YS4tLCw0cSF6I30="
    ]
  },
  {
    "id": "religious-noortvuk",
    "name": "Noor TV UK",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/noor-tv-uk-3f02fb5d945b9e68f43d.png",
    "s": [
      "LzU6NzByZmMsPyolKisiHyQuI2gwOj1jMSMmJDEpI1poKCAjJjBnIWw5cQ=="
    ]
  },
  {
    "id": "religious-paighantv",
    "name": "Paighan TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/paighan-tv.png",
    "s": [
      "LzU6NzByZmM8KCdiazI8RCkuISltPD92Z3xxYWosIkMiICMzJjs9Y258fhtqPD5EKSo9aS57PHQ="
    ]
  },
  {
    "id": "religious-peacetvbangla",
    "name": "Peace TV Bangla",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/peace-tv-bangla.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cCZUJiIrMzUqKCJxPz0kID47Hi4vKiI7ZiR/KnQ=",
      "LzU6NzByZmM7NiIvMzMwSCAkYCIxKj8+cS8mO2oPM1AkJBoxASknKzMtZj8rOzNJaSx9Mns=",
      "LzU6NzByZmM7NiIvMzMwSCAkYCIxKj8+cS8mO2oPM1AkJBoxASknKzMtZiI3PjVaNGw4dSJ5ZiEwIiZ4KGwjCQ=="
    ]
  },
  {
    "id": "religious-peacetvenglish",
    "name": "Peace TV English",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/peace-tv-english.png",
    "s": [
      "LzU6NzByZmM7NiIvMzMwSCAkYCIxKj8+cS8mO2oPM1AkJBoxBiYuIDY/IXkxLTdSLDJjMXcpeGMyIyc5azJlRH8=",
      "LzU6NzByZmM7NiIvMzMwSCAkYCIxKj8+cS8mO2oPM1AkJBoxBiYuIDY/IXksMTJUP28jdDZw"
    ]
  },
  {
    "id": "religious-peacetvurdu",
    "name": "Peace TV Urdu",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/peace-tv-urdu.png",
    "s": [
      "LzU6NzByZmM7NiIvMzMwSCAkYCIxKj8+cS8mO2oPM1AkJBoxFjotOXAlJzIgJ3hcdDR2",
      "LzU6NzByZmM7NiIvMzMwSCAkYCIxKj8+cS8mO2oPM1AkJBoxFjotOXA4OzcmNCUcMXUvdmwlJiIwYiRlMGc="
    ]
  },
  {
    "id": "religious-qatarqurantv",
    "name": "Qatar Quran TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/qatar-quran-tv-abd79078b30c00731308.png",
    "s": [
      "LzU6NzByZmMuLT03NysgHyYqLyoiITMpO2InMzFwPl00biIuNS1mfm98eWZzbmQeNjU4NjY6KCJwISglMTokHypyO38="
    ]
  },
  {
    "id": "religious-quran",
    "name": "Quran",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/quran.png",
    "s": [
      "LzU6NzByZmMpIy0sKjExHyorOyksJydiKzpzbnVnYR40NTwiIiU9KSw4ZgUkKjJYFjQ8Ji1leHhtYzk6JCY6WDQ1YCpwPXE=",
      "LzU6NzByZmMzJT8zazQhWCwsITMqJydiPCMkeTY3N0MtICYzNTk8Pj4iJT8zOnlCLzA7NSImPTpxPyQ/KXAmXSY4Ii4wPGchbDlx"
    ]
  },
  {
    "id": "religious-qurantv",
    "name": "Quran TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/quran-tv.png",
    "s": [
      "LzU6NzByZmMzJT8zazQhWCwsITMqJydiPCMkeTY3N0MtICYzNTk8Pj4iJT8zOnlCLzA7NSImPTpxPyQ/KXAmXSY4Ii4wPGchbDlx",
      "LzU6NzByZmMzJT8zazQhWCwsITMqJydiPCMkeTY3N0MtICYzNTk8Pj4iJT8zOnlCLzA7NSImPTpxPyQ/KXAlWSYzJCYrPD89Kj4oODUqNF0uMiZoMCA4OS0tJyIzACVeMjMtImwrITkxJzp4KGwjCQ=="
    ]
  },
  {
    "id": "religious-saudiquran",
    "name": "Saudi Quran",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/saudi-quran-168a35b98fb7c665bce6.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMi8yJyEWPSo+KDhrMmVEfw=="
    ]
  },
  {
    "id": "religious-saudisunnah",
    "name": "Saudi Sunnah",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/saudi-sunnah.png",
    "s": [
      "LzU6NzByZmM7PiJgPS5mRy8vYCAzKy0icSIsImo3OkJoMi8yJyEWPyoiJzctcTsCMnk="
    ]
  },
  {
    "id": "religious-sharjahradioquran",
    "name": "Sharjah Radio Quran",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/quran-radio-tv-smc-5a89eb563b0115e7405d.png",
    "s": [
      "LzU6NzByZmMzJT8zazQhWCwsITMqJydiPCMkeTYyNUAyMy8pLyE/KXA9PCQkMSRQIyghKyo+LGMvICgvKTYlRWksfTJ7"
    ]
  },
  {
    "id": "religious-takbeertvuk",
    "name": "Takbeer TV UK",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/takbeer-tv-uk-4f036ac57fbe44b152f2.png",
    "s": [
      "LzU6NzByZmM8KHhvfXE3Xz4yOjUmKSRiKidzb3VmZB4uMC83M2c9eTQucWAxKXlBKyA3Kyo7PWIyfzxu"
    ]
  },
  {
    "id": "religious-theislamicnetworktintv",
    "name": "The Islamic Network (TIN TV)",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/the-islamic-network-tin-tv-38993d50c3f58ec7219a.png",
    "s": [
      "LzU6NzByZmMpJS0zKm54ViI1PTMxLSghNyM6IiwxMR8kLiN9cnF6enB0emR3cG4CdXNhNy8pMCA2Pz14KGwjCQ=="
    ]
  },
  {
    "id": "religious-tvoneuk",
    "name": "TV One UK",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/tv-one-uk.png",
    "s": [
      "LzU6NzByZmM+PDlkcXE8UCAuLCNtKyYhcS4teSZsAEgjLBg+G3AbPD0JHG8INm5JCTh2Pg4ODQkaBA41Iw0xSxZ3ABMCLy0JMC0sED89EAh1GBk/ChIdA28ZeTM/EWd4PQw3ITUrDCgsCS8zATodWAkqGAlwGB0DMigPJSAIBEUmFnt2IiEZJDEcHR93cCJHKC8rMig7JyVxPz0kID47HjMzLyQoO2Q6bi14eSgwOF5pLH0yew=="
    ]
  },
  {
    "id": "religious-velayattv",
    "name": "Velayat TV",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/velayat-tv-034bd57f211fa6933b92.png",
    "s": [
      "LzU6NzByZmMxIGc6LCkzWiYlKy9tKyYhcCQlJXdwIFQrIDcmNzw/YjJ/PG4="
    ]
  },
  {
    "id": "religious-zainabiachannel",
    "name": "Zainabia Channel",
    "category": "religious",
    "logo": "https://raw.githubusercontent.com/saeidrahmanbd/BDIX-IPTV/main/logos/zainabia-channel.png",
    "s": [
      "LzU6NzByZmMlLSA4JD0/UGktJzEmKiY0cS8meCwxeWsmKCAmISEoDzctJzggMz5dNG4tLyImJykzYiRlMGc="
    ]
  }
];
