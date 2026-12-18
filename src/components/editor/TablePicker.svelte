<script lang="ts">
  interface Props {
    onselect?: (rows: number, cols: number) => void
  }

  let { onselect }: Props = $props()

  const ROWS = 8
  const COLS = 10
  const rowIndices = Array.from({ length: ROWS }, (_, i) => i)
  const colIndices = Array.from({ length: COLS }, (_, i) => i)

  let hoverRow = $state(0)
  let hoverCol = $state(0)
</script>

<div class="picker" role="grid" aria-label="Elegir tamaño de tabla">
  <div class="label">{hoverRow || 1} × {hoverCol || 1}</div>
  <div class="grid" onmouseleave={() => ((hoverRow = 0), (hoverCol = 0))}>
    {#each rowIndices as r}
      {#each colIndices as c}
        <button
          type="button"
          class:active={r < hoverRow && c < hoverCol}
          onmouseenter={() => {
            hoverRow = r + 1
            hoverCol = c + 1
          }}
          onclick={() => onselect?.(r + 1, c + 1)}
          aria-label={`${r + 1} filas por ${c + 1} columnas`}
        ></button>
      {/each}
    {/each}
  </div>
</div>

<style>
  .picker {
    padding: var(--space-2);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
    user-select: none;
  }

  .label {
    font-size: 0.75rem;
    color: var(--color-text-muted);
    text-align: center;
    margin-block-end: var(--space-2);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(10, 1.1rem);
    gap: 2px;
  }

  button {
    width: 1.1rem;
    height: 1.1rem;
    padding: 0;
    border: 1px solid var(--color-border);
    border-radius: 2px;
    background: transparent;
  }

  button.active {
    background: var(--color-primary);
    border-color: var(--color-primary);
  }
</style>
