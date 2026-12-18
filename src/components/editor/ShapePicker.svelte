<script lang="ts">
  import type { ShapeSize, ShapeVariant } from '../../lib/editor/shape'

  interface Props {
    onselect?: (attrs: { variant: ShapeVariant; background: string; size: ShapeSize }) => void
  }

  let { onselect }: Props = $props()

  const variants: { id: ShapeVariant; label: string; background: string }[] = [
    { id: 'rounded', label: 'Rectángulo redondeado', background: '#EFF6FF' },
    { id: 'square', label: 'Rectángulo', background: '#ECFDF5' },
    { id: 'pill', label: 'Píldora', background: '#FEFCE8' },
    { id: 'circle', label: 'Círculo', background: '#FDF2F8' },
  ]

  const sizes: { id: ShapeSize; label: string; title: string }[] = [
    { id: 'small', label: 'S', title: 'Pequeño' },
    { id: 'medium', label: 'M', title: 'Mediano' },
    { id: 'large', label: 'L', title: 'Grande' },
  ]

  let selected: ShapeVariant = $state('rounded')
  let size: ShapeSize = $state('medium')
</script>

<div class="shape-picker" role="dialog" aria-label="Insertar forma">
  <p class="label">Forma</p>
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

  <p class="label">Tamaño</p>
  <div class="row sizes">
    {#each sizes as item (item.id)}
      <button
        type="button"
        class="size"
        class:selected={size === item.id}
        onclick={() => (size = item.id)}
        title={`Tamaño ${item.title}`}
        aria-label={`Tamaño ${item.title}`}
      >{item.label}</button>
    {/each}
  </div>

  <button
    type="button"
    class="btn btn-primary insert"
    onclick={() => {
      const variant = variants.find((v) => v.id === selected) ?? variants[0]!
      onselect?.({ variant: selected, background: variant.background, size })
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

  .label {
    margin: var(--space-2) 0 var(--space-1);
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .row {
    display: flex;
    gap: var(--space-2);
    flex-wrap: wrap;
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

  .size {
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--color-text-muted);
    cursor: pointer;
  }

  .size:hover {
    background: var(--color-surface-muted);
  }

  .size.selected {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: var(--color-primary-soft);
  }

  .insert {
    width: 100%;
    margin-block-start: var(--space-3);
  }
</style>
