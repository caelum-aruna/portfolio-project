import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { CODE_SNIPPETS } from './codeSnippets';

function countSnippetChars(snippet) {
    return snippet.lines.reduce(
        (sum, line) => sum + line.reduce((ls, tok) => ls + tok.v.length, 0) + 1,
        0,
    );
}

export function useCodeTyper() {
    const activeIndex = ref(0);
    const charCount = ref(0);
    const isComplete = ref(false);

    let timerId = null;
    let reducedMotion = false;

    const activeSnippet = computed(() => CODE_SNIPPETS[activeIndex.value]);
    const totalChars = computed(() => countSnippetChars(activeSnippet.value));

    const visibleLines = computed(() => {
        let remaining = charCount.value;
        const output = [];

        for (const line of activeSnippet.value.lines) {
            if (remaining <= 0 && output.length > 0) {
                break;
            }

            const tokens = [];
            for (const tok of line) {
                if (remaining <= 0) {
                    break;
                }
                const slice = tok.v.slice(0, remaining);
                if (slice.length > 0) {
                    tokens.push({ t: tok.t, v: slice });
                    remaining -= slice.length;
                }
            }

            output.push(tokens);
            remaining -= 1; // newline step
        }

        return output;
    });

    const clearTimer = () => {
        if (timerId !== null) {
            clearTimeout(timerId);
            timerId = null;
        }
    };

    const scheduleNext = () => {
        clearTimer();

        if (reducedMotion) {
            charCount.value = totalChars.value;
            isComplete.value = true;
            return;
        }

        if (charCount.value < totalChars.value) {
            isComplete.value = false;
            charCount.value += 1;
            timerId = setTimeout(scheduleNext, 26);
        } else {
            isComplete.value = true;
            timerId = setTimeout(() => {
                selectSnippet((activeIndex.value + 1) % CODE_SNIPPETS.length);
            }, 2800);
        }
    };

    const selectSnippet = (index) => {
        clearTimer();
        activeIndex.value = index;
        charCount.value = reducedMotion ? countSnippetChars(CODE_SNIPPETS[index]) : 0;
        isComplete.value = reducedMotion;
        if (!reducedMotion) {
            timerId = setTimeout(scheduleNext, 180);
        }
    };

    const replay = () => selectSnippet(activeIndex.value);

    onMounted(() => {
        reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        selectSnippet(0);
    });

    onBeforeUnmount(clearTimer);

    return {
        snippets: CODE_SNIPPETS,
        activeIndex,
        activeSnippet,
        visibleLines,
        isComplete,
        selectSnippet,
        replay,
    };
}

