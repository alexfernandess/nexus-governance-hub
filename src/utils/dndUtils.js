/**
 * Reordena itens dentro da mesma lista (coluna).
 */
export const reorderList = (list, startIndex, endIndex) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
};

/**
 * Move um item entre listas (colunas) diferentes.
 */
export const moveBetweenLists = (sourceList, destinationList, droppableSource, droppableDestination) => {
    const sourceClone = Array.from(sourceList);
    const destClone = Array.from(destinationList);

    // Extrai o item da origem
    const [removed] = sourceClone.splice(droppableSource.index, 1);

    // Atualiza metadados de status/coluna do item
    const updatedItem = {
        ...removed,
        status: droppableDestination.droppableId,
        _columnId: droppableDestination.droppableId
    };

    // Insere no destino
    destClone.splice(droppableDestination.index, 0, updatedItem);

    return {
        newSourceList: sourceClone,
        newDestinationList: destClone,
        movedItem: updatedItem
    };
};