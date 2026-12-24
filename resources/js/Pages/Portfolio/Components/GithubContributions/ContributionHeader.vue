<script setup>
import { GitCommitHorizontal, RotateCcw, ExternalLink } from 'lucide-vue-next';

defineProps({
    compact: {
        type: Boolean,
        default: false,
    },
    isLoading: Boolean,
    isLive: Boolean,
    totalCount: {
        type: Number,
        default: 0,
    },
    username: {
        type: String,
        default: null,
    },
});

const emit = defineEmits(['replay']);
</script>

<template>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2.5">
            <GitCommitHorizontal class="w-4 h-4 text-[#2DA44E]" />
            <div>
                <h3
                    class="font-heading font-bold text-zinc-900 dark:text-white leading-tight"
                    :class="compact ? 'text-sm' : 'text-lg'"
                >
                    GitHub Contributions
                </h3>
                <p class="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    <template v-if="isLoading">Syncing contribution graph...</template>
                    <template v-else>{{ totalCount.toLocaleString() }} contributions in the last year</template>
                </p>
            </div>
        </div>

        <div class="flex items-center gap-2">
            <span
                class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border"
                :class="isLive
                    ? 'bg-[#2DA44E]/15 border-[#2DA44E]/50 text-[#1F7A38] dark:text-[#2DA44E]'
                    : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400'"
            >
                <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="isLive ? 'bg-[#2DA44E] shadow-[0_0_6px_#2DA44E] animate-pulse' : 'bg-zinc-400'"
                ></span>
                <span>{{ isLive ? 'Live' : 'Preview' }}</span>
            </span>

            <button
                type="button"
                @click="emit('replay')"
                title="Replay wave animation"
                class="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
                <RotateCcw class="w-3.5 h-3.5" />
            </button>

            <a
                v-if="username"
                :href="`https://github.com/${username}`"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
                <span>@{{ username }}</span>
                <ExternalLink class="w-3 h-3" />
            </a>
        </div>
    </div>
</template>

