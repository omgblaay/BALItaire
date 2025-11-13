import React from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useDrag, useDrop } from 'react-dnd';
import { DragLayer } from './DragLayer';

const TestDragItem = () => {
  const [{ isDragging }, drag] = useDrag({
    type: 'test',
    item: { id: 'test-card', name: 'Test Card' },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      style={{
        width: 100,
        height: 150,
        backgroundColor: 'red',
        opacity: isDragging ? 0.5 : 1,
        cursor: 'grab',
        margin: 20,
        borderRadius: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: 14,
      }}
    >
      Drag Me
    </div>
  );
};

const TestDropZone = () => {
  const [{ isOver }, drop] = useDrop({
    accept: 'test',
    drop: (item) => {
      console.log('Dropped:', item);
      alert(`Dropped: ${item.name}`);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div
      ref={drop}
      style={{
        width: 200,
        height: 200,
        backgroundColor: isOver ? 'lightgreen' : 'lightgray',
        border: '2px dashed gray',
        margin: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 16,
      }}
    >
      Drop Zone
    </div>
  );
};

export function TestDrag() {
  return (
    <DndProvider backend={HTML5Backend}>
      <div style={{ padding: 20 }}>
        <h2>Drag and Drop Test</h2>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <TestDragItem />
          <TestDropZone />
        </div>
        <p>Try dragging the red square to the drop zone.</p>
      </div>
      <DragLayer />
    </DndProvider>
  );
}