import { computed, onMounted, ref, watch } from 'vue';
import {
    extractGithubUsername,
    generateFallbackContributions,
    getMonthLabels,
    groupByWeeks,
} from './contributionUtils';

const API_BASE = 'https://github-contributions-api.jogruber.de/v4';
const DEFAULT_GITHUB_USERNAME = 'Muh-Ikbal';

export function useContributions(githubUrlRef) {
    const days = ref([]);
    const totalCount = ref(0);
    const isLoading = ref(true);
    const isLive = ref(false);
    const animationSeed = ref(0);

    const username = computed(
        () => extractGithubUsername(githubUrlRef.value) || DEFAULT_GITHUB_USERNAME,
    );
    const weeks = computed(() => groupByWeeks(days.value));
    const monthLabels = computed(() => getMonthLabels(weeks.value));

    const longestStreak = computed(() => {
        let best = 0;
        let current = 0;
        for (const day of days.value) {
            if (day.count > 0) {
                current += 1;
                if (current > best) {
                    best = current;
                }
            } else {
                current = 0;
            }
        }
        return best;
    });

    const activeDays = computed(() => days.value.filter((d) => d.count > 0).length);

    const applyFallback = () => {
        const fallback = generateFallbackContributions(364);
        days.value = fallback.days;
        totalCount.value = fallback.total;
        isLive.value = false;
    };

    const loadContributions = async () => {
        isLoading.value = true;
        const user = username.value;

        if (!user) {
            applyFallback();
            isLoading.value = false;
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/${encodeURIComponent(user)}?y=last`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const payload = await response.json();
            if (!Array.isArray(payload.contributions) || payload.contributions.length === 0) {
                throw new Error('Empty contributions payload');
            }

            days.value = payload.contributions.slice(-364);
            totalCount.value = payload.total?.lastYear
                ?? days.value.reduce((sum, d) => sum + (d.count || 0), 0);
            isLive.value = true;
        } catch {
            applyFallback();
        } finally {
            isLoading.value = false;
            animationSeed.value += 1;
        }
    };

    const replayAnimation = () => {
        animationSeed.value += 1;
    };

    onMounted(loadContributions);
    watch(username, loadContributions);

    return {
        username,
        weeks,
        monthLabels,
        totalCount,
        longestStreak,
        activeDays,
        isLoading,
        isLive,
        animationSeed,
        replayAnimation,
    };
}

