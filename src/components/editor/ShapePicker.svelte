<script lang="ts">
  import type { ShapeVariant } from '../../lib/editor/shape'

  interface Props {
    onselect?: (attrs: { variant: ShapeVariant; background: string; width: string }) => void
  }

  let { onselect }: Props = $props()

  const variants: { id: ShapeVariant; label: string; background: string }[] = [
    { id: 'rounded', label: 'Rectángulo redondeado', background: '#EFF6FF' },
    { id: 'square', label: 'Rectángulo', background: '#ECFDF5' },
    { id: 'pill', label: 'Píldora', background: '#FEFCE8' },
    { id: 'circle', label: 'Círculo', background: '#FDF2F8' },
  ]

  let selected: ShapeVariant = $state('rounded')
</script>

<div class="shape-picker" role="dialog" aria-label="Insertar forma">
  <div class="row">
    {#each variants as variant (variant.id)}
      <button
        type="button"
        class="choice"
        class:selected={selected === variant.id}
        onclick={() => (selected = variant.id)}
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
  <p class="hint">Después puedes arrastrar una esquina para cambiar su tamaño.</p>
  <button
    type="button"
    class="btn btn-primary insert"
    onclick={() => {
      const variant = variants.find((v) => v.id === selected) ?? variants[0]!
      onselect?.({ variant: selected, background: variant.background, width: '320px' })
    }}
  >Insertar forma</button>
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
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: transparent;
    cursor: pointer;
  }

  .choice:hover {
    background: var(--color-surface-muted);
  }

  .choice.selected {
    border-color: var(--color-primary);
    box-shadow: var(--focus-ring);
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
    margin: var(--space-2) 0;
    font-size: 0.75rem;
    color: var(--color-text-muted);
  }

  .insert {
    width: 100%;
  }
</style>
