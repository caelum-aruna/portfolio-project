export const LEVEL_CLASSES = [
    'contrib-level-0',
    'contrib-level-1',
    'contrib-level-2',
    'contrib-level-3',
    'contrib-level-4',
];

export function getCellAnimationStyle(weekIndex, dayIndex, level) {
    const waveDelay = weekIndex * 55 + dayIndex * 18;
    if (!level || level <= 0) {
        return { animationDelay: `${waveDelay}ms` };
    }

    return {
        animationDelay: `${waveDelay}ms`,
    };
}

export const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function extractGithubUsername(url) {
    if (!url || typeof url !== 'string') {
        return null;
    }

    try {
        const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
        if (!parsed.hostname.includes('github.com')) {
            return null;
        }

        const segment = parsed.pathname.split('/').filter(Boolean)[0];
        if (!segment || segment.toLowerCase() === 'example') {
            return null;
        }

        return segment;
    } catch {
        return null;
    }
}

export function groupByWeeks(days) {
    const weeks = [];
    let current = [];

    for (const day of days) {
        current.push(day);
        if (current.length === 7) {
            weeks.push(current);
            current = [];
        }
    }

    if (current.length > 0) {
        weeks.push(current);
    }

    return weeks;
}

export function getMonthLabels(weeks) {
    const labels = [];
    let lastMonth = -1;
    let lastIndex = -4;

    weeks.forEach((week, index) => {
        const firstDay = week[0];
        if (!firstDay?.date) {
            return;
        }

        const month = new Date(`${firstDay.date}T00:00:00`).getMonth();
        if (month !== lastMonth && index - lastIndex >= 3) {
            labels.push({ index, label: MONTH_NAMES[month] });
            lastMonth = month;
            lastIndex = index;
        }
    });

    return labels;
}

export function formatContributionDate(dateStr) {
    if (!dateStr) {
        return '';
    }

    return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function seededRandom(seed) {
    const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return value - Math.floor(value);
}

export function generateFallbackContributions(totalDays = 364) {
    const days = [];
    const today = new Date();
    let total = 0;

    for (let i = totalDays - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const dayOfWeek = date.getDay();
        const rand = seededRandom(i + 17);
        const weekendPenalty = dayOfWeek === 0 || dayOfWeek === 6 ? 0.25 : 0;
        const score = rand - weekendPenalty;

        let level = 0;
        let count = 0;
        if (score > 0.78) {
            level = 4;
            count = 9 + Math.floor(seededRandom(i * 3) * 7);
        } else if (score > 0.56) {
            level = 3;
            count = 6 + Math.floor(seededRandom(i * 5) * 3);
        } else if (score > 0.34) {
            level = 2;
            count = 3 + Math.floor(seededRandom(i * 7) * 3);
        } else if (score > 0.16) {
            level = 1;
            count = 1 + Math.floor(seededRandom(i * 11) * 2);
        }

        total += count;
        days.push({
            date: date.toISOString().slice(0, 10),
            count,
            level,
        });
    }

    return { days, total };
}

