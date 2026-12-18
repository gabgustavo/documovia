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

  const sizes: { id: ShapeSize; label: string }[] = [
    { id: 'small', label: 'Pequeño' },
    { id: 'medium', label: 'Mediano' },
    { id: 'large', label: 'Grande' },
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

  .sizes {
    flex-wrap: wrap;
  }

  .size {
    padding: 0.25rem 0.6rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: 0.75rem;
    font-weight: 600;
    cursor: pointer;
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
