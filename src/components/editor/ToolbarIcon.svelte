<script lang="ts">
  type IconName =
    | 'undo'
    | 'redo'
    | 'bulletList'
    | 'orderedList'
    | 'code'
    | 'hr'
    | 'alignLeft'
    | 'alignCenter'
    | 'alignRight'
    | 'alignJustify'
    | 'link'
    | 'image'
    | 'signature'

  let { name }: { name: IconName } = $props()
</script>

<svg
  width="16"
  height="16"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === 'undo'}
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  {:else if name === 'redo'}
    <path d="m15 14 5-5-5-5" />
    <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
  {:else if name === 'bulletList'}
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="18" r="1.3" fill="currentColor" stroke="none" />
  {:else if name === 'orderedList'}
    <path d="M9 6h11M9 12h11M9 18h11" />
    <text x="1.75" y="8.4" font-size="6" font-weight="700" fill="currentColor" stroke="none">1</text>
    <text x="1.75" y="14" font-size="6" font-weight="700" fill="currentColor" stroke="none">2</text>
    <text x="1.75" y="19.6" font-size="6" font-weight="700" fill="currentColor" stroke="none">3</text>
  {:else if name === 'code'}
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  {:else if name === 'hr'}
    <line x1="5" y1="12" x2="19" y2="12" />
  {:else if name === 'alignLeft'}
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="15" y1="12" x2="3" y2="12" />
    <line x1="17" y1="18" x2="3" y2="18" />
  {:else if name === 'alignCenter'}
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="18" y1="12" x2="6" y2="12" />
    <line x1="20" y1="18" x2="4" y2="18" />
  {:else if name === 'alignRight'}
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="9" y1="12" x2="21" y2="12" />
    <line x1="7" y1="18" x2="21" y2="18" />
  {:else if name === 'alignJustify'}
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="21" y1="12" x2="3" y2="12" />
    <line x1="21" y1="18" x2="3" y2="18" />
  {:else if name === 'link'}
    <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
    <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
  {:else if name === 'image'}
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
  {:else if name === 'signature'}
    <path d="m12 19 7-7 3 3-7 7-3-3z" />
    <path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="m2 2 7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  {/if}
</svg>
