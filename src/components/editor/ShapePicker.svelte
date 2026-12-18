<script lang="ts">
  import type { ShapeVariant } from '../../lib/editor/shape'

  interface Props {
    onselect?: (attrs: { variant: ShapeVariant; background: string }) => void
  }

  let { onselect }: Props = $props()

  const variants: { id: ShapeVariant; label: string; background: string }[] = [
    { id: 'rounded', label: 'Rectángulo redondeado', background: '#EFF6FF' },
    { id: 'square', label: 'Rectángulo', background: '#ECFDF5' },
    { id: 'pill', label: 'Píldora', background: '#FEFCE8' },
    { id: 'circle', label: 'Círculo', background: '#FDF2F8' },
  ]
</script>

<div class="shape-picker" role="dialog" aria-label="Insertar forma">
  <div class="row">
    {#each variants as variant (variant.id)}
      <button
        type="button"
        class="choice"
        onclick={() => onselect?.({ variant: variant.id, background: variant.background })}
        aria-label={variant.label}
        title={variant.label}
      >
        <span
          class={`preview preview-${variant.id}`}
          style={`background:${variant.background}`}
          aria-hidden="true"
        ></span>
      </button>
    {/each}
  </div>
  <p class="hint">La forma se inserta con texto editable dentro.</p>
</div>

<style>
  .shape-picker {
    padding: var(--space-3);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
  }

  .row {
    display: flex;
    gap: var(--space-2);
  }

  .choice {
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    cursor: pointer;
  }

  .choice:hover {
    background: var(--color-surface-muted);
  }

  .preview {
    display: block;
    width: 1.6rem;
    height: 1.15rem;
    border: 1px solid var(--color-border-strong);
  }

  .preview-rounded {
    border-radius: 0.35rem;
  }

  .preview-pill {
    border-radius: 999px;
  }

  .preview-circle {
    border-radius: 50%;
    height: 1.6rem;
  }

  .hint {
    margin: var(--space-2) 0 0;
    font-size: 0.75rem;
    color: var(--color-text-muted);
  }
</style>
