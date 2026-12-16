/*
 * Medytacja wdzięczności / Gratitude Meditation — shared content.
 * Texts, timings and pacing live here, separate from the app logic, so the
 * same file can later be exported to JSON for the iOS app.
 *
 * Voice: each prompt has an id. A recording of it goes to
 *   medytacja-wdziecznosci/audio/<lang>/<id>.mp3
 * Set voiceReady: true for a language once its recordings are in place.
 * The list of files to record is in medytacja-wdziecznosci/audio/README.md.
 *
 * gratitude-1 is the author's text; gratitude-2..5 are still a draft.
 */
window.PROG_CONTENT = {
  shared: {
    pace: {
      default: 5.5,          // breaths per minute
      min: 4.5,
      max: 7,
      step: 0.5,
      inhaleRatio: 0.4,      // inhale : exhale = 2 : 3
      rampFrom: 7,           // Settle starts at this pace…
      rampSeconds: 60        // …and slows to the personal pace over 60 s
    },
    // Phase lengths in seconds, per session length (minutes).
    phases: {
      5:  [ ['arrive', 30], ['settle', 150], ['open', 30], ['gratitude', 60],  ['return', 30] ],
      10: [ ['arrive', 60], ['settle', 300], ['open', 60], ['gratitude', 120], ['return', 60] ]
    },
    // When each prompt plays (seconds from start), per session length.
    schedule: {
      5: [ [0, 'arrive-1'], [12, 'arrive-2'],
           [30, 'settle-1'], [70, 'settle-2'], [110, 'settle-3'], [150, 'settle-4'],
           [180, 'open-1'],
           [210, 'gratitude-1'], [236, 'gratitude-2'], [255, 'gratitude-4'],
           [272, 'return-1'], [290, 'return-2'] ],
      10: [ [0, 'arrive-1'], [20, 'arrive-2'], [40, 'arrive-3'],
            [60, 'settle-1'], [120, 'settle-2'], [190, 'settle-3'], [260, 'settle-4'], [320, 'settle-5'],
            [360, 'open-1'], [390, 'open-2'],
            [420, 'gratitude-1'], [450, 'gratitude-2'], [474, 'gratitude-3'], [497, 'gratitude-4'], [522, 'gratitude-5'],
            [540, 'return-1'], [575, 'return-2'] ]
    },
    calibration: { paces: [6.5, 6.0, 5.5, 5.0, 4.5], blockSec: 90, restSec: 15 },
    crisis: {
      US: [ ['988 Suicide & Crisis Lifeline', 'Call or text 988'], ['Emergency', '911'] ],
      CA: [ ['Suicide Crisis Helpline', 'Call or text 988'], ['Emergency', '911'] ],
      GB: [ ['Samaritans', '116 123'], ['Emergency', '999'] ],
      IE: [ ['Samaritans', '116 123'], ['Emergency', '112'] ],
      AU: [ ['Lifeline', '13 11 14'], ['Emergency', '000'] ],
      PL: [ ['Telefon zaufania dla dorosłych', '116 123'], ['Telefon zaufania dla dzieci i młodzieży', '116 111'],
            ['Centrum Wsparcia (całodobowo)', '800 70 2222'], ['Numer alarmowy', '112'] ],
      DEFAULT: [ ['Emergency', '112 in Europe, 911 in North America'] ]
    },
    crisisDirectoryUrl: 'https://findahelpline.com'
  },

  pl: {
    voiceReady: false,
    appName: 'Medytacja wdzięczności',
    phaseNames: { arrive: 'Przybycie', settle: 'Oddech', open: 'Otwarcie', gratitude: 'Wdzięczność', return: 'Powrót' },
    prompts: {
      'arrive-1': 'Usiądź wygodnie. Możesz zamknąć oczy albo patrzeć miękko w jeden punkt.',
      'arrive-2': 'Zauważ miejsca, którymi ciało dotyka podłoża. Jeśli wolisz, po prostu słuchaj dźwięków wokół.',
      'arrive-3': 'Pozwól, żeby ramiona, szczęka i dłonie trochę zmiękły. Tylko tyle, ile jest w porządku.',
      'settle-1': 'Teraz podążaj za światłem: rośnie przy wdechu, maleje przy wydechu. Oddychaj bez wysiłku.',
      'settle-2': 'Wydech może być trochę dłuższy i swobodny, jak westchnienie bez dźwięku.',
      'settle-3': 'Jeśli myśli odpłynęły, to normalne. Po prostu wróć do następnego wdechu.',
      'settle-4': 'Jeśli brakuje ci powietrza, wróć do własnego rytmu. Nic nie musi być idealne.',
      'settle-5': 'Zauważ łagodne unoszenie się i opadanie. Nie musisz teraz robić nic więcej.',
      'open-1': 'Pozwól oddechowi oddychać samemu. Zauważ przestrzeń wokół siebie, dźwięki, powietrze w pokoju.',
      'open-2': 'Pozwól uwadze się poszerzyć, jakby przestrzeń wokół nie miała krawędzi.',
      'gratitude-1': 'Jeśli to w porządku, poczuj bicie swojego serca albo połóż dłoń na klatce piersiowej i poczuj jej ciepło. Podziękuj mu w myślach za to, że nieprzerwanie niesie cię przez to życie. Wyobraź sobie, że z tej wdzięczności rozlewa się w nim ciepłe światło i otacza cię dookoła.',
      'gratitude-2': 'Przywołaj jedną konkretną, małą rzecz z ostatnich dni: osobę, chwilę, smak, czyjś życzliwy gest.',
      'gratitude-3': 'Przypomnij sobie szczegóły: miejsce, światło, dźwięki, czyjąś twarz.',
      'gratitude-4': 'Zauważ, co ci to dało. Pozwól, żeby uczucie było takie, jakie jest, nawet bardzo małe, i z każdym wydechem lekko się rozszerzało.',
      'gratitude-5': 'Jeśli nic nie przychodzi, to też w porządku. Wystarczy wdzięczność za ten oddech albo życzliwa myśl o kimś bliskim.',
      'return-1': 'Z tego miejsca: jaki jeden mały krok chcesz dziś zrobić?',
      'return-2': 'Porusz dłońmi, weź pełniejszy oddech i otwórz oczy, kiedy zechcesz.',
      'calib-1': 'Podążaj za światłem: rośnie przy wdechu, maleje przy wydechu.',
      'calib-rate': 'Jak łatwo i spokojnie oddychało się w tym tempie?'
    },
    endText: {
      5: 'To było pięć minut dla ciebie. Cokolwiek się wydarzyło, było w porządku.',
      10: 'To było dziesięć minut dla ciebie. Cokolwiek się wydarzyło, było w porządku.'
    },
    grounding: [
      'Otwórz oczy i rozejrzyj się po pokoju.',
      'Weź trzy spokojne oddechy we własnym tempie.',
      'Nazwij trzy rzeczy, które widzisz.'
    ],
    ui: {
      pageTitle: 'Medytacja wdzięczności — spokojny oddech i otwarta uwaga',
      safetyEyebrow: 'Zanim zaczniesz',
      safetyTitle: 'Kilka szczerych słów',
      safety1: 'To praktyka relaksacyjna. Nie jest terapią, wyrobem medycznym ani diagnozą.',
      safety2: 'Jeśli masz napady paniki, niedawno przeżytą traumę, padaczkę fotogenną, chorobę serca lub jesteś w ciąży wysokiego ryzyka, najpierw porozmawiaj z lekarzem lub terapeutą.',
      safety3: 'Jeśli pojawi się zawrót głowy, mrowienie, silny lęk albo trudne wspomnienia: przerwij, otwórz oczy i oddychaj we własnym tempie. Sesję możesz zakończyć w każdej chwili.',
      safety4: 'Wszystko zostaje na tym urządzeniu. Nic nie jest nigdzie wysyłane.',
      crisisTitle: 'Jeśli jesteś w kryzysie',
      region: 'Twój region',
      regionOther: 'Inny',
      crisisDirectory: 'Znajdź telefon zaufania w swoim kraju',
      understand: 'Rozumiem',
      homeEyebrow: 'Codzienna praktyka',
      homeLead: 'Kilka minut spokojnego, prowadzonego oddechu, otwartej uwagi i wdzięczności. Podążaj za światłem, pozwól oddechowi się uspokoić, a potem uwadze się poszerzyć.',
      len5: '5 minut', len10: '10 minut', lengthLabel: 'Długość sesji',
      optVoice: 'Głos lektorki', voiceSoon: '(nagrania wkrótce)',
      optCaptions: 'Napisy', optSound: 'Dźwięk oddechu', optEyes: 'Tryb z zamkniętymi oczami',
      eyesHint: 'Tryb z zamkniętymi oczami przyciemnia ekran i prowadzi dźwiękiem. Delikatny dzwonek oznacza nową fazę i koniec.',
      paceLine: 'Twoje tempo: <strong>{pace}</strong> oddechu na minutę',
      paceDefault: '(domyślne)', paceCalibrated: '(z „Znajdź swoje tempo”)', paceAdjusted: '(dopasowane przez ciebie)',
      begin: 'Zacznij', calibrate: 'Znajdź swoje tempo', practice: 'Twoja praktyka',
      footnote: 'Najlepiej ze słuchawkami lub cichymi głośnikami. Nic nie opuszcza tego urządzenia.',
      safetyLink: 'Bezpieczeństwo i pomoc', siteLink: 'reikihealing.pl',
      checkIn: 'Na początek', checkOut: 'Na koniec',
      checkInTitle: 'Jak się teraz czujesz?', checkOutTitle: 'A jak teraz?',
      tension: 'Napięcie', space: 'Poczucie przestrzeni',
      tensionLow: '0 brak', tensionHigh: '10 bardzo duże', spaceLow: '0 ciasno', spaceHigh: '10 szeroko',
      paceQ: 'Jak było tempo oddechu?',
      pfbSlow: 'Za szybko, zwolnij', pfbOk: 'W sam raz', pfbFast: 'Za wolno, przyspiesz',
      intention: 'Jeden mały krok na dziś', intentionNote: '(opcjonalnie, zostaje na tym urządzeniu)',
      continue: 'Dalej', skip: 'Pomiń',
      breatheIn: 'wdech', breatheOut: 'wydech',
      slower: 'Wolniej', faster: 'Szybciej', pause: 'Pauza', resume: 'Wznów', end: 'Zakończ',
      slowerAria: 'Wolniejsze tempo oddechu', fasterAria: 'Szybsze tempo oddechu',
      timeLeft: 'Pozostały czas', sessionAria: 'Sesja praktyki',
      rateHint: 'Na razie oddychaj we własnym tempie.',
      rateLabels: ['Trudno', '', 'Średnio', '', 'Bardzo łatwo'],
      paceUnit: 'oddechu na minutę', paceShort: 'odd./min',
      paceSet: '{pace} oddechu na minutę.',
      nextPace: 'Następne tempo: {pace} oddechu na minutę.',
      calibBlock: 'Tempo {pace} · {n} z {total}', calibRest: 'Przerwa · {n} z {total}',
      groundEyebrow: 'Sesja zakończona', groundTitle: 'Wylądujmy łagodnie',
      groundNote: 'Zatrzymanie się jest zawsze w porządku. Jeśli pojawiło się coś trudnego, numery pomocy są w „Bezpieczeństwo i pomoc”.',
      endEarly: 'Dziękuję za ten czas dla siebie.',
      endSub: 'Do zobaczenia jutro, o dowolnej porze.', endSubEarly: 'Przerwanie to też część praktyki.',
      done: 'Gotowe',
      calibEyebrow: 'Znajdź swoje tempo · około 9 minut', calibTitle: 'Które tempo jest najłatwiejsze?',
      calibIntro1: 'Pooddychasz ze światłem w pięciu tempach, od 6,5 do 4,5 oddechu na minutę, po 90 sekund każde. Pomiędzy nimi odpoczniesz 15 sekund i ocenisz, jak łatwo i spokojnie się oddychało.',
      calibIntro2: 'Tempo z najwyższą oceną stanie się domyślne. Przy remisie wybieramy szybsze. Możesz to powtórzyć za kilka tygodni.',
      start: 'Start', back: 'Wróć',
      calibResult: 'Twoje tempo: <strong>{pace}</strong> oddechu na minutę.',
      calibColPace: 'Tempo (oddechy/min)', calibColRating: 'Twoja ocena (1–5)', yourPace: '(twoje tempo)',
      practiceEyebrow: 'Twoja praktyka', practiceTitle: 'Jak idzie',
      practiceNote: 'Prawdziwa zmiana pojawia się po 4–6 tygodniach krótkiej codziennej praktyki, a nie po jednej sesji.',
      chartTitle: 'Napięcie przed sesją, średnia tygodniowa (0–10)',
      statWeek: 'dni praktyki w tym tygodniu', statMonth: 'dni praktyki w 4 tygodnie',
      statChange: 'średnia zmiana napięcia na sesję (ostatnie {n})', statChangeEmpty: 'zmiana napięcia (wymaga obu ocen)',
      chartEmpty: 'Wykres pojawi się po dwóch tygodniach z oceną na początek. Kilka minut dziennie wystarczy.',
      chartAria: 'Tygodniowa średnia napięcia przed sesją',
      weekOf: 'Tydzień od {date}', sessions1: 'sesja', sessionsN: 'sesje', sessions5: 'sesji',
      clear: 'Usuń historię',
      clearConfirm: 'Usunąć wszystkie sesje i zapisane tempo z tego urządzenia? Tego nie da się cofnąć.',
      langSwitch: 'English'
    }
  },

  en: {
    voiceReady: false,
    appName: 'Gratitude Meditation',
    phaseNames: { arrive: 'Arrive', settle: 'Settle', open: 'Open', gratitude: 'Gratitude', return: 'Return' },
    prompts: {
      'arrive-1': 'Find a comfortable position. You can close your eyes, or rest your gaze softly on one point.',
      'arrive-2': 'Notice where your body meets the chair or the floor. If you prefer, just listen to the sounds around you.',
      'arrive-3': 'Let your shoulders, jaw and hands soften, only as much as feels okay.',
      'settle-1': 'Now follow the light: it grows as you breathe in and softens as you breathe out. No effort needed.',
      'settle-2': 'Let the out-breath be a little longer and easy, like a quiet sigh.',
      'settle-3': 'If your mind has wandered, that’s completely normal. Simply come back with the next breath.',
      'settle-4': 'If you feel short of breath, return to your own rhythm. Nothing here needs to be perfect.',
      'settle-5': 'Notice the gentle rise and fall. There is nothing else you need to do right now.',
      'open-1': 'Let your breath breathe itself. Notice the space around you, the sounds, the air in the room.',
      'open-2': 'Let your attention widen, as if the space you are in has no edges.',
      'gratitude-1': 'If it feels okay, notice your heartbeat, or rest a hand on your chest and feel its warmth. Silently thank your heart for carrying you, beat after beat, through this life. Imagine that from this gratitude a warm light spreads through it and gently surrounds you.',
      'gratitude-2': 'Bring to mind one specific, small thing from the last few days: a person, a moment, a taste, someone’s kindness.',
      'gratitude-3': 'Recall the details: the place, the light, the sounds, a face.',
      'gratitude-4': 'Notice what it gave you. Let the feeling be as it is, even if it’s small, and let it widen a little with each out-breath.',
      'gratitude-5': 'If nothing comes, that’s okay too. Gratitude for this breath, or a kind wish for someone close, is enough.',
      'return-1': 'From this place: what is one small step you’d like to take today?',
      'return-2': 'Move your hands, take a fuller breath, and open your eyes whenever you’re ready.',
      'calib-1': 'Follow the light: it grows as you breathe in and softens as you breathe out.',
      'calib-rate': 'How easy and calm did that pace feel?'
    },
    endText: {
      5: 'That was five minutes for you. Whatever happened was okay.',
      10: 'That was ten minutes for you. Whatever happened was okay.'
    },
    grounding: [
      'Open your eyes and look around the room.',
      'Take three easy breaths at your own pace.',
      'Name three things you can see.'
    ],
    ui: {
      pageTitle: 'Gratitude Meditation — slow breathing and open attention',
      safetyEyebrow: 'Before you begin',
      safetyTitle: 'A few honest words',
      safety1: 'This is a relaxation practice. It is not therapy, a medical device or a diagnosis.',
      safety2: 'If you live with panic attacks, recent trauma, photosensitive epilepsy, a heart condition, or a high-risk pregnancy, please talk to your doctor or therapist first.',
      safety3: 'If you feel dizzy, tingly, very anxious, or difficult memories come up: stop, open your eyes and breathe at your own pace. You can end a session at any moment.',
      safety4: 'Everything stays on this device. Nothing is sent anywhere.',
      crisisTitle: 'If you are in crisis',
      region: 'Your region',
      regionOther: 'Other',
      crisisDirectory: 'Find a helpline in your country',
      understand: 'I understand',
      homeEyebrow: 'A daily practice',
      homeLead: 'A few minutes of slow, paced breathing, open attention and gratitude. Follow the light, let the breath settle, then let your attention widen.',
      len5: '5 minutes', len10: '10 minutes', lengthLabel: 'Session length',
      optVoice: 'Voice guidance', voiceSoon: '(recordings coming soon)',
      optCaptions: 'Captions', optSound: 'Breath sound', optEyes: 'Eyes-closed mode',
      eyesHint: 'Eyes-closed mode dims the screen and guides you with sound. A soft chime marks each new phase and the end.',
      paceLine: 'Your pace: <strong>{pace}</strong> breaths per minute',
      paceDefault: '(default)', paceCalibrated: '(from Find my pace)', paceAdjusted: '(adjusted by you)',
      begin: 'Begin', calibrate: 'Find my pace', practice: 'Your practice',
      footnote: 'Works best with headphones or quiet speakers. Nothing leaves your device.',
      safetyLink: 'Safety & help', siteLink: 'reikihealing.pl',
      checkIn: 'Check in', checkOut: 'Check out',
      checkInTitle: 'How are you right now?', checkOutTitle: 'And how are you now?',
      tension: 'Tension', space: 'Sense of space',
      tensionLow: '0 none', tensionHigh: '10 a lot', spaceLow: '0 cramped', spaceHigh: '10 wide open',
      paceQ: 'How was the breathing pace?',
      pfbSlow: 'Too fast, go slower', pfbOk: 'Just right', pfbFast: 'Too slow, go faster',
      intention: 'One small step for today', intentionNote: '(optional, stays on this device)',
      continue: 'Continue', skip: 'Skip',
      breatheIn: 'breathe in', breatheOut: 'breathe out',
      slower: 'Slower', faster: 'Faster', pause: 'Pause', resume: 'Resume', end: 'End session',
      slowerAria: 'Slower breathing pace', fasterAria: 'Faster breathing pace',
      timeLeft: 'Time remaining', sessionAria: 'Practice session',
      rateHint: 'Breathe at your own pace for now.',
      rateLabels: ['Hard', '', 'Okay', '', 'Very easy'],
      paceUnit: 'breaths per minute', paceShort: 'breaths/min',
      paceSet: '{pace} breaths per minute.',
      nextPace: 'Next pace: {pace} breaths per minute.',
      calibBlock: 'Pace {pace} · {n} of {total}', calibRest: 'Rest · {n} of {total}',
      groundEyebrow: 'Session ended', groundTitle: 'Let’s land gently',
      groundNote: 'Stopping is always okay. If something difficult came up, the help numbers are under “Safety & help”.',
      endEarly: 'Thank you for taking this time.',
      endSub: 'See you tomorrow, at whatever time suits you.', endSubEarly: 'Stopping is part of practice too.',
      done: 'Done',
      calibEyebrow: 'Find my pace · about 9 minutes', calibTitle: 'Which pace feels easiest?',
      calibIntro1: 'You’ll breathe with the light at five paces, from 6.5 down to 4.5 breaths per minute, 90 seconds each. Between them you’ll rest for 15 seconds and rate how easy and calm the pace felt.',
      calibIntro2: 'The pace you rate highest becomes your default. If two are tied, we choose the faster one. You can repeat this in a few weeks.',
      start: 'Start', back: 'Back',
      calibResult: 'Your pace: <strong>{pace}</strong> breaths per minute.',
      calibColPace: 'Pace (breaths/min)', calibColRating: 'Your rating (1–5)', yourPace: '(your pace)',
      practiceEyebrow: 'Your practice', practiceTitle: 'How it’s going',
      practiceNote: 'Real change shows up over 4–6 weeks of short daily practice, not in a single session.',
      chartTitle: 'Tension before each session, weekly average (0–10)',
      statWeek: 'days practised this week', statMonth: 'days practised in 4 weeks',
      statChange: 'average tension change per session (last {n})', statChangeEmpty: 'tension change (needs check-in and check-out)',
      chartEmpty: 'The chart appears after two weeks with a check-in. A few minutes a day is enough.',
      chartAria: 'Weekly average tension before sessions',
      weekOf: 'Week of {date}', sessions1: 'session', sessionsN: 'sessions',
      clear: 'Delete history',
      clearConfirm: 'Delete all sessions and your saved pace from this device? This cannot be undone.',
      langSwitch: 'Polski'
    }
  }
};
