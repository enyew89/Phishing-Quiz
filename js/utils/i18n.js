(function () {
  const DEFAULT_LOCALE = {
    app: {
      title: 'Cybersecurity Awareness Quiz',
      brand: 'Cybersecurity Awareness Quiz',
      description: 'Cybersecurity awareness quiz platform focused on phishing and social engineering.'
    },
    theme: {
      dark: 'Dark Mode',
      light: 'Light Mode'
    },
    welcome: {
      title: 'Phishing and Social Engineering Awareness Test',
      subtitle: 'Test your readiness against phishing and social engineering risks.',
      languageLabel: 'Language',
      nameLabel: 'Your name (optional)',
      namePlaceholder: 'Enter your name',
      start: 'Start Quiz',
      continueAnonymous: 'Continue Anonymously',
      resume: 'Resume Saved Quiz',
      noSavedProgress: 'No saved quiz progress found yet.',
      lastResultPrefix: 'Last Result:'
    },
    consent: {
      title: 'Data Consent',
      body: 'By continuing, you agree that your name (if provided), quiz answers, bookmarks, and score will be saved for your progress and research purposes.',
      agree: 'I Agree',
      cancel: 'Cancel'
    },
    quiz: {
      title: 'Cybersecurity Quiz',
      questionOf: 'Question {current} of {total}',
      next: 'Next',
      finish: 'Finish Quiz',
      end: 'End Quiz',
      bookmark: 'Bookmark Question',
      unbookmark: 'Remove Bookmark',
      bookmarked: 'Bookmarked for later review',
      selectAnswer: 'Please select an answer to continue.',
      savedProgress: 'Progress saved automatically.',
      reviewAnswers: 'Review Answers',
      reviewBookmarked: 'Review Bookmarked Questions'
    },
    endDialog: {
      title: 'End Quiz Early?',
      body: 'You can finish now and see your score based on answered questions.',
      end: 'End Quiz',
      continue: 'Continue Quiz'
    },
    result: {
      title: 'Quiz Results',
      subtitle: 'Great effort! Here is your cybersecurity awareness summary.',
      name: 'Name',
      score: 'Score',
      level: 'Awareness Level',
      recommendation: 'Recommendation',
      restart: 'Restart Quiz',
      review: 'Review Answers',
      reviewBookmarked: 'Review Bookmarked Questions'
    },
    review: {
      title: 'Review Answers',
      subtitle: 'See the correct answer, your answer, and why it matters for each question.',
      correctAnswer: 'Correct answer',
      yourAnswer: 'Your answer',
      explanation: 'Explanation',
      bookmarked: 'Bookmarked',
      correct: 'Correct',
      incorrect: 'Incorrect',
      unanswered: 'Unanswered',
      backToResults: 'Back to Results',
      restart: 'Restart Quiz',
      emptyBookmarks: 'You have not bookmarked any questions yet.'
    },
    levels: {
      low: 'Low Awareness',
      moderate: 'Moderate Awareness',
      high: 'High Awareness'
    },
    explanations: {
      phishing: 'This is the safest choice because it helps you verify the message before taking action. The correct answer is {answer}.',
      social_engineering: 'This response avoids giving away credentials or access. The correct answer is {answer}.',
      email_security: 'Verifying through a trusted second channel reduces the risk of a spoofed request. The correct answer is {answer}.',
      password_security: 'Using unique passwords and a password manager limits the impact of a breach. The correct answer is {answer}.',
      mobile_security: 'Suspicious links should be ignored and checked through official apps or websites. The correct answer is {answer}.',
      default: 'The correct answer is {answer}.'
    },
    messages: {
      loading: 'Loading quiz...',
      loadError: 'Unable to load quiz data.',
      loadErrorHint: 'If you opened this file directly, keep questions-data.js next to index.html or run a local server and refresh.',
      noProgress: 'No saved quiz progress found yet.'
    }
  };

  const cache = new Map();

  function deepMerge(base, override) {
    const result = Array.isArray(base) ? [...base] : { ...base };

    Object.keys(override || {}).forEach((key) => {
      const baseValue = result[key];
      const overrideValue = override[key];

      if (baseValue && typeof baseValue === 'object' && !Array.isArray(baseValue) && overrideValue && typeof overrideValue === 'object' && !Array.isArray(overrideValue)) {
        result[key] = deepMerge(baseValue, overrideValue);
        return;
      }

      result[key] = overrideValue;
    });

    return result;
  }

  function getByPath(source, path) {
    return path.split('.').reduce((value, key) => {
      if (value && Object.prototype.hasOwnProperty.call(value, key)) {
        return value[key];
      }
      return undefined;
    }, source);
  }

  function format(template, values) {
    return String(template).replace(/\{(\w+)\}/g, (_, key) => {
      if (Object.prototype.hasOwnProperty.call(values, key)) {
        return values[key];
      }
      return `{${key}}`;
    });
  }

  async function loadLocale(language) {
    const resolvedLanguage = ['en', 'am', 'ar'].includes(language) ? language : 'en';

    if (cache.has(resolvedLanguage)) {
      return cache.get(resolvedLanguage);
    }

    let locale = DEFAULT_LOCALE;

    if (resolvedLanguage !== 'en') {
      try {
        const response = await fetch(`./locales/${resolvedLanguage}.json`, { cache: 'no-store' });
        if (response.ok) {
          locale = deepMerge(DEFAULT_LOCALE, await response.json());
        }
      } catch {
        locale = DEFAULT_LOCALE;
      }
    }

    cache.set(resolvedLanguage, locale);
    return locale;
  }

  function createTranslator(locale) {
    return function t(path, values = {}, fallback = '') {
      const resolved = getByPath(locale, path) ?? getByPath(DEFAULT_LOCALE, path) ?? fallback ?? path;
      if (typeof resolved !== 'string') {
        return fallback || path;
      }
      return format(resolved, values);
    };
  }

  window.CYBER_QUIZ_I18N = {
    loadLocale,
    createTranslator,
    defaultLocale: DEFAULT_LOCALE,
    supportedLanguages: ['en', 'am', 'ar']
  };
})();
