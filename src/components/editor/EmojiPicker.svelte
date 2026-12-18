<script lang="ts">
  interface Props {
    oninsert?: (emoji: string) => void
  }

  let { oninsert }: Props = $props()

  const EMOJIS = [
    '😀', '😃', '😄', '😁', '😊', '😍', '🥰', '😘', '😎', '🤩',
    '🙂', '😉', '😅', '😂', '🤣', '😭', '😢', '😡', '😱', '🤔',
    '👍', '👎', '👏', '🙌', '👌', '🤝', '🙏', '💪', '✌️', '🫶',
    '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '💔', '✨', '⭐',
    '🔥', '🎉', '🎊', '🎁', '🏆', '🥇', '🚀', '💡', '📌', '📎',
    '✅', '❌', '⚠️', '❓', '❗', '💬', '📝', '📚', '💼', '⏰',
    '🎯', '💎', '🌟', '🌱', '🍀', '🍎', '🍕', '🍔', '☕', '🍺',
    '🎵', '🎶', '🎨', '🏠', '🚗', '✈️', '🌍', '☀️', '🌙', '⚡',
    '😴', '🤯', '🤗', '🥳', '😇', '🤓', '🧠', '💯', '🔔', '📈',
    '🔍', '🧩', '🎬', '🎮', '🎲', '🏅', '🧭', '🔑', '🔒', '🏁',
  ]
</script>

<div class="emoji-picker" role="dialog" aria-label="Elegir emoji">
  <div class="grid">
    {#each EMOJIS as emoji (emoji)}
      <button
        type="button"
        class="emoji"
        onclick={() => oninsert?.(emoji)}
        aria-label={`Insertar emoji ${emoji}`}
      >{emoji}</button>
    {/each}
  </div>
</div>

<style>
  .emoji-picker {
    width: 17rem;
    max-height: 16rem;
    overflow-y: auto;
    padding: var(--space-2);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 2px;
  }

  button {
    display: grid;
    place-items: center;
    padding: var(--space-1);
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: 1.1rem;
    cursor: pointer;
  }

  button:hover {
    background: var(--color-surface-muted);
  }
</style>
