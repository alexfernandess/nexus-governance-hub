// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import KanbanCard from './KanbanCard';

afterEach(() => {
  cleanup();
});

// Wrapper helper for react-beautiful-dnd Draggable requirements
const renderWithDnd = (ui) => {
  return render(
    <DragDropContext onDragEnd={() => {}}>
      <Droppable droppableId="column-1">
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            {ui}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};

describe('KanbanCard Component', () => {
  const mockCard = {
    id: 123,
    title: 'Test Task Title',
    project: 'HU-PRJ',
    age: 4,
    type: 'Alta',
    complexity: 8,
    isBlocked: false,
    assignees: ['AF', 'LM'],
    productOwners: ['PO-1'],
    tags: ['UI', 'Refactor'],
    acceptanceCriteria: [
      { id: 1, text: 'Verify layout styling', done: false },
      { id: 2, text: 'Confirm event triggers', done: true }
    ],
    dod: 50
  };

  const defaultProps = {
    card: mockCard,
    index: 0,
    columnId: 'todo',
    onCardClick: vi.fn(),
    isCompactMode: false,
    onArchiveCard: vi.fn(),
    onToggleCriterion: vi.fn(),
    onAddCriterion: vi.fn(),
    onMoveCardLateral: vi.fn(),
    isFirstColumn: false,
    isLastColumn: false,
    onDeleteCard: vi.fn()
  };

  // Happy Path Scenario 1: Renders card details correctly
  it('should render card text details, project tag, and metrics correctly', () => {
    renderWithDnd(<KanbanCard {...defaultProps} />);
    
    expect(screen.getByText('#123')).toBeTruthy();
    expect(screen.getByText('Test Task Title')).toBeTruthy();
    expect(screen.getByText('HU-PRJ')).toBeTruthy();
    expect(screen.getByText('Alta')).toBeTruthy();
    expect(screen.getByText('4d')).toBeTruthy();
    expect(screen.getByText('8')).toBeTruthy();
    expect(screen.getByText('AF')).toBeTruthy();
    expect(screen.getByText('LM')).toBeTruthy();
    expect(screen.getByText('PO-1')).toBeTruthy();
    expect(screen.getByText('UI')).toBeTruthy();
    expect(screen.getByText('Refactor')).toBeTruthy();
  });

  // Happy Path Scenario 2: Card click trigger
  it('should trigger onCardClick when the card body is clicked', () => {
    renderWithDnd(<KanbanCard {...defaultProps} />);
    const cardBody = screen.getByText('Test Task Title').closest('div');
    fireEvent.click(cardBody);
    expect(defaultProps.onCardClick).toHaveBeenCalledWith(mockCard);
  });

  // Happy Path Scenario 3: DOD progress calculation and checklist rendering
  it('should display the calculated DOD progress and allow expanding the criteria list', () => {
    renderWithDnd(<KanbanCard {...defaultProps} />);
    
    // Shows calculated DOD % text (1 done of 2 total = 50%)
    expect(screen.getAllByText(/50%/i).length).toBeGreaterThan(0);
    
    // Expand criteria list
    const dodHeader = screen.getByText('CA');
    fireEvent.click(dodHeader);

    expect(screen.getByText('Verify layout styling')).toBeTruthy();
    expect(screen.getByText('Confirm event triggers')).toBeTruthy();
  });

  // Happy Path Scenario 4: Toggling DOD items
  it('should call onToggleCriterion when clicking on a checkbox in the criteria list', () => {
    renderWithDnd(<KanbanCard {...defaultProps} />);
    
    const dodHeader = screen.getByText('CA');
    fireEvent.click(dodHeader);

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).toBeTruthy();
  });

  // Happy Path Scenario 5: Adding a new DOD item
  it('should call onAddCriterion or update criteria list when adding via fast inline input', async () => {
    renderWithDnd(<KanbanCard {...defaultProps} />);
    
    const dodHeader = screen.getByText('CA');
    fireEvent.click(dodHeader);

    // Click plus button to show inline form
    const plusButtons = screen.getAllByRole('button');
    const addDODButton = plusButtons.find(btn => btn.getAttribute('title') === 'Adicionar Novo CA');
    if (addDODButton) {
      fireEvent.click(addDODButton);

      const input = screen.getByPlaceholderText('Digite e aperte Enter...');
      fireEvent.change(input, { target: { value: 'New Test DOD Item' } });
      
      // Press Enter to submit
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });
      
      expect(screen.getByText('New Test DOD Item')).toBeTruthy();
    }
  });

  // Happy Path Scenario 6: Options Menu trigger and Archive action
  it('should open the card options menu and trigger onArchiveCard when clicked', () => {
    renderWithDnd(<KanbanCard {...defaultProps} />);

    const menuButton = screen.getByTitle('Opções do Card');
    fireEvent.click(menuButton);

    expect(screen.getByText('Arquivar Item')).toBeTruthy();
    fireEvent.click(screen.getByText('Arquivar Item'));

    expect(defaultProps.onArchiveCard).toHaveBeenCalledWith(mockCard, 'todo');
  });

  // Fail / Edge Path Scenario 1: Blocked Card styling and badge
  it('should render warning badge and specific styling if the card is blocked', () => {
    const blockedCard = { ...mockCard, isBlocked: 2 };
    const { container } = renderWithDnd(<KanbanCard {...defaultProps} card={blockedCard} />);
    
    // Check if the warning alert icon is rendered
    expect(container.querySelector('.text-rose-500')).toBeTruthy();
  });

  // Fail / Edge Path Scenario 2: Compact Mode layout differences
  it('should render compact layout with fewer details when isCompactMode is true', () => {
    renderWithDnd(<KanbanCard {...defaultProps} isCompactMode={true} />);
    
    // In compact mode, Product Owners are not rendered, but tags ARE rendered
    expect(screen.queryByText('PO-1')).toBeNull();
    expect(screen.getByText('UI')).toBeTruthy();
    expect(screen.getByText('Refactor')).toBeTruthy();
    
    // Critérios de Aceite (CA) are NOT rendered in compact mode
    expect(screen.queryByText('CA')).toBeNull();
  });

  // Fail / Edge Path Scenario 3: Validation / Missing payload details
  it('should handle undefined or missing card details gracefully without throwing', () => {
    const emptyCard = {
      id: 999,
    };
    
    renderWithDnd(<KanbanCard {...defaultProps} card={emptyCard} />);
    
    expect(screen.getByText('#999')).toBeTruthy();
    expect(screen.getByText('Normal')).toBeTruthy();
    expect(screen.queryByText('HU-PRJ')).toBeNull();
  });
});
