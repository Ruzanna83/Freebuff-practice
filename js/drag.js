export function enableDragReorder(grid, onReorder) {
  let draggedCard = null;
  let orderChanged = false;

  function getCard(target) {
    return target instanceof Element ? target.closest('.widget-card') : null;
  }

  function getOrder() {
    return [...grid.querySelectorAll('.widget-card')].map((card) => card.dataset.widgetId);
  }

  const cards = grid.querySelectorAll('.widget-card');

  cards.forEach((card) => {
    const handle = card.querySelector('.widget-drag-handle');
    if (!handle) return;

    handle.addEventListener('pointerdown', () => {
      card.draggable = true;
    });

    const releaseHandle = () => {
      if (!draggedCard) {
        card.draggable = false;
      }
    };
    handle.addEventListener('pointerup', releaseHandle);
    handle.addEventListener('pointercancel', releaseHandle);
    handle.addEventListener('pointerleave', releaseHandle);

    card.addEventListener('dragstart', (event) => {
      draggedCard = card;
      orderChanged = false;
      card.classList.add('widget-card-dragging');
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', card.dataset.widgetId);
      }
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('widget-card-dragging');
      card.draggable = false;
      draggedCard = null;
      for (const item of cards) {
        item.classList.remove('widget-card-over');
      }
      if (orderChanged) {
        orderChanged = false;
        onReorder(getOrder());
      }
    });
  });

  grid.addEventListener('dragover', (event) => {
    if (!draggedCard) return;
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }

    const target = getCard(event.target);
    if (!target || target === draggedCard) return;

    for (const item of cards) {
      item.classList.remove('widget-card-over');
    }

    const rect = target.getBoundingClientRect();
    const insertBefore = event.clientY < rect.top + rect.height / 2;
    const reference = insertBefore ? target : target.nextSibling;
    if (draggedCard.nextSibling === reference) return;

    grid.insertBefore(draggedCard, reference);
    target.classList.add('widget-card-over');
    orderChanged = true;
  });

  grid.addEventListener('drop', (event) => {
    if (!draggedCard) return;
    event.preventDefault();
  });
}
