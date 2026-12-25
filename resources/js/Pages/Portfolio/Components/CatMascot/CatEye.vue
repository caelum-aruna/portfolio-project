<script setup>
import { computed } from 'vue';

const props = defineProps({
    side: {
        type: String,
        required: true,
        validator: (v) => v === 'left' || v === 'right',
    },
    cx: { type: Number, required: true },
    cy: { type: Number, required: true },
    pupilX: { type: Number, default: 0 },
    pupilY: { type: Number, default: 0 },
    dilation: { type: Number, default: 0.25 },
});

const isLeft = computed(() => props.side === 'left');

const eyePath = computed(() =>
    isLeft.value
        ? 'M -11.2 -2.4 C -6.2 -9.6, 5.8 -8.6, 10.6 2.4 C 5.2 8.8, -5.6 8.2, -11.2 -2.4 Z'
        : 'M 11.2 -2.4 C 6.2 -9.6, -5.8 -8.6, -10.6 2.4 C -5.2 8.8, 5.6 8.2, 11.2 -2.4 Z',
);

const upperLidPath = computed(() =>
    isLeft.value
        ? 'M -11.8 -2.8 C -6.4 -10.4, 6.2 -9.2, 11 2.4'
        : 'M 11.8 -2.8 C 6.4 -10.4, -6.2 -9.2, -11 2.4',
);

const SLIT_PATH = 'M 0 -6.4 Q 4.3 0 0 6.4 Q -4.3 0 0 -6.4 Z';

// Dynamic feline vertical slit width widens smoothly across all browsers (including Firefox)
const pupilScaleX = computed(() => Number((0.34 + props.dilation * 0.66).toFixed(3)));

// Precomputed radial iris striations for organic feline iris texture
const irisFibers = Array.from({ length: 20 }, (_, idx) => {
    const angle = (idx / 20) * Math.PI * 2;
    const inner = idx % 2 === 0 ? 2.4 : 3.2;
    const outer = idx % 2 === 0 ? 8.6 : 7.8;
    return {
        x1: Number((Math.cos(angle) * inner).toFixed(2)),
        y1: Number((Math.sin(angle) * inner).toFixed(2)),
        x2: Number((Math.cos(angle) * outer).toFixed(2)),
        y2: Number((Math.sin(angle) * outer).toFixed(2)),
        bright: idx % 2 === 0,
    };
});

const clipId = computed(() => `cat-eye-clip-${props.side}`);
const irisGradId = computed(() => `cat-iris-grad-${props.side}`);
const shadowGradId = computed(() => `cat-lid-shadow-${props.side}`);
const scleraGradId = computed(() => `cat-sclera-${props.side}`);
const tearX = computed(() => (isLeft.value ? 9.4 : -9.4));
</script>

<template>
    <g :transform="`translate(${cx}, ${cy})`">
        <defs>
            <clipPath :id="clipId">
                <path :d="eyePath" />
            </clipPath>

            <radialGradient :id="scleraGradId" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stop-color="#2c3a25" />
                <stop offset="80%" stop-color="#172014" />
                <stop offset="100%" stop-color="#090d08" />
            </radialGradient>

            <radialGradient :id="irisGradId" cx="48%" cy="46%" r="54%">
                <stop offset="0%" stop-color="#eefc9c" />
                <stop offset="22%" stop-color="#c3e84b" />
                <stop offset="52%" stop-color="#65b832" />
                <stop offset="78%" stop-color="#266923" />
                <stop offset="93%" stop-color="#103314" />
                <stop offset="100%" stop-color="#061409" />
            </radialGradient>

            <linearGradient :id="shadowGradId" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#000000" stop-opacity="0.62" />
                <stop offset="44%" stop-color="#000000" stop-opacity="0.16" />
                <stop offset="70%" stop-color="#000000" stop-opacity="0" />
                <stop offset="100%" stop-color="#000000" stop-opacity="0.22" />
            </linearGradient>
        </defs>

        <!-- Clipped eyeball interior -->
        <g :clip-path="`url(#${clipId})`">
            <!-- Deep shaded eye chamber -->
            <rect x="-14" y="-12" width="28" height="24" :fill="`url(#${scleraGradId})`" />

            <!-- Moving Iris + Fibers + Slit Pupil -->
            <g :style="{ transform: `translate(${pupilX}px, ${pupilY}px)`, transition: 'transform 75ms ease-out' }">
                <!-- Main Iris -->
                <circle cx="0" cy="0" r="9.4" :fill="`url(#${irisGradId})`" />

                <!-- Subtle amber inner collarette ring -->
                <circle cx="0" cy="0" r="4.5" fill="none" stroke="#fef08a" stroke-width="1.2" opacity="0.34" />

                <!-- Fine Radial Iris Striations -->
                <g stroke-linecap="round">
                    <line
                        v-for="(f, idx) in irisFibers"
                        :key="idx"
                        :x1="f.x1"
                        :y1="f.y1"
                        :x2="f.x2"
                        :y2="f.y2"
                        :stroke="f.bright ? '#ecfccb' : '#0b240f'"
                        :stroke-width="f.bright ? '0.45' : '0.6'"
                        :opacity="f.bright ? '0.32' : '0.38'"
                    />
                </g>

                <!-- Lower bounced light arc inside iris -->
                <path
                    d="M -5.5 4.8 Q 0 8.2 5.5 4.8"
                    fill="none"
                    stroke="#d9f99d"
                    stroke-width="1.3"
                    stroke-linecap="round"
                    opacity="0.45"
                />

                <!-- Dynamic Vertical Feline Slit Pupil -->
                <g :style="{ transform: `scaleX(${pupilScaleX})`, transition: 'transform 180ms ease-out' }">
                    <path :d="SLIT_PATH" fill="#050708" />
                    <path :d="SLIT_PATH" fill="none" stroke="#182e14" stroke-width="0.45" opacity="0.7" />
                </g>
            </g>

            <!-- Upper eyelid 3D depth cast shadow -->
            <rect x="-14" y="-12" width="28" height="24" :fill="`url(#${shadowGradId})`" />

            <!-- Glossy wet-cornea specular catchlights (consistent top-left light source) -->
            <g :style="{ transform: `translate(${(pupilX * 0.22).toFixed(2)}px, ${(pupilY * 0.22).toFixed(2)}px)`, transition: 'transform 90ms ease-out' }">
                <ellipse cx="-3.4" cy="-3.1" rx="2.4" ry="1.45" transform="rotate(-24 -3.4 -3.1)" fill="#ffffff" opacity="0.92" />
                <circle cx="-1.3" cy="-4.3" r="0.65" fill="#ffffff" opacity="0.75" />
                <circle cx="3.5" cy="2.6" r="0.95" fill="#ecfccb" opacity="0.58" />
            </g>

            <!-- Natural sliding upper eyelid for realistic blinking -->
            <rect
                x="-14"
                y="-12"
                width="28"
                height="24"
                class="cat-eyelid fill-zinc-900 dark:fill-zinc-100"
            />
        </g>

        <!-- Dark feline eyelid rim & subtle inner corner -->
        <path :d="eyePath" fill="none" stroke="#09090b" stroke-width="1.2" opacity="0.85" />
        <path :d="upperLidPath" fill="none" stroke="#09090b" stroke-width="1.9" stroke-linecap="round" />
        <circle :cx="tearX" cy="2.2" r="0.95" fill="#9f5f6a" opacity="0.65" />
    </g>
</template>

<style scoped>
@keyframes felineBlink {
    0%, 91%, 100% {
        transform: translateY(-24px);
    }
    94.5%, 96% {
        transform: translateY(0);
    }
}

.cat-eyelid {
    transform: translateY(-24px);
    animation: felineBlink 4.8s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
    .cat-eyelid {
        animation: none;
        transform: translateY(-24px);
    }
}
</style>
