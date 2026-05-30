import React from 'react';
import type { GarmentStatus, Order } from './App';

interface Props {
  orders: Order[];
  selectedStatus: GarmentStatus | 'all';
}

const statusLabel: Record<GarmentStatus, string> = {
  received: 'Received',
  in_cleaning: 'In Cleaning',
  ready: 'Ready for Pickup',
  delivered: 'Delivered',
};

export const OrdersList: React.FC<Props> = ({ orders, selectedStatus }) => {
  if (orders.length === 0) {
    return <p>No active orders.</p>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {orders.map((order) => (
        <div
          key={order.id}
          style={{
            border: '1px solid #ccc',
            borderRadius: 4,
            padding: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong>{order.id}</strong>
            <span>{order.customerName}</span>
          </div>
          <small>Created: {new Date(order.createdAt).toLocaleString()}</small>
          <ul>
            {order.garments.filter((g) => selectedStatus === 'all' || g.status === selectedStatus).length === 0 ? (
              <li>No garments with selected status.</li>
            ) : (
              order.garments
                .filter((g) => selectedStatus === 'all' || g.status === selectedStatus)
                .map((g) => (
                  <li key={g.id}>
                    {g.description} - <em>{statusLabel[g.status] ?? g.status}</em>
                  </li>
                ))
            )}
          </ul>
        </div>
      ))}
    </div>
  );
};
