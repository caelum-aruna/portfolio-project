<script setup>
import { RotateCcw, Terminal } from 'lucide-vue-next';
import { TOKEN_CLASSES } from './codeSnippets';
import { useCodeTyper } from './useCodeTyper';

defineProps({
    compact: {
        type: Boolean,
        default: false,
    },
});

const {
    snippets,
    activeIndex,
    activeSnippet,
    visibleLines,
    isComplete,
    selectSnippet,
    replay,
} = useCodeTyper();
</script>

<template>
    <div
        class="w-full rounded-2xl bg-[#0b0d10] border border-zinc-800 shadow-xl overflow-hidden flex flex-col font-mono select-none"
        role="img"
        aria-label="Animated code editor showcasing Laravel, Vue 3, and deployment scripts"
    >
        <!-- Window Top Bar + File Tabs -->
        <div class="flex items-center justify-between gap-2 px-3 py-2 bg-zinc-950 border-b border-zinc-800">
            <div class="flex items-center gap-1.5 shrink-0">
                <span class="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-[#2DA44E]"></span>
            </div>

            <div class="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0">
                <button
                    v-for="(snippet, idx) in snippets"
                    :key="snippet.id"
                    type="button"
                    @click="selectSnippet(idx)"
                    class="px-2 py-0.5 rounded text-[10px] sm:text-[11px] whitespace-nowrap transition-colors"
                    :class="idx === activeIndex
                        ? 'bg-zinc-800 text-white border border-zinc-700'
                        : 'text-zinc-500 hover:text-zinc-300 border border-transparent'"
                >
                    {{ snippet.filename }}
                </button>
            </div>

            <button
                type="button"
                @click="replay"
                title="Replay typing animation"
                class="p-1 rounded text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors shrink-0"
            >
                <RotateCcw class="w-3 h-3" />
            </button>
        </div>

        <!-- Code Area -->
        <div
            class="flex-1 overflow-x-auto px-3 sm:px-4"
            :class="compact ? 'py-3 min-h-[210px] text-[10px] sm:text-[11px]' : 'py-5 min-h-[290px] text-[11px] sm:text-[13px]'"
        >
            <div
                v-for="(line, lineIdx) in visibleLines"
                :key="`${activeSnippet.id}-${lineIdx}`"
                class="flex items-start leading-relaxed whitespace-pre"
            >
                <span class="w-6 shrink-0 text-right pr-3 text-zinc-600 select-none">
                    {{ lineIdx + 1 }}
                </span>
                <span class="flex-1 min-w-0">
                    <span
                        v-for="(tok, tokIdx) in line"
                        :key="tokIdx"
                        :class="TOKEN_CLASSES[tok.t] || TOKEN_CLASSES.plain"
                    >{{ tok.v }}</span>
                    <span
                        v-if="lineIdx === visibleLines.length - 1"
                        class="inline-block w-[7px] h-[14px] align-middle ml-0.5 bg-[#2DA44E] animate-pulse"
                    ></span>
                </span>
            </div>
        </div>

        <!-- Bottom Status Bar -->
        <div
            class="flex items-center justify-between gap-2 px-3 py-1.5 bg-zinc-950 border-t border-zinc-800 text-[10px] text-zinc-500"
        >
            <span class="inline-flex items-center gap-1.5">
                <Terminal class="w-3 h-3 text-[#2DA44E]" />
                <span :class="isComplete ? 'text-[#2DA44E]' : 'text-zinc-400'">
                    {{ isComplete ? 'Compiled successfully' : 'Typing...' }}
                </span>
            </span>
            <span class="text-zinc-400">{{ activeSnippet.lang }}</span>
        </div>
    </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
    display: none;
}
.no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
</style>

