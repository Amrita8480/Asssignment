import React, { useState, useEffect } from 'react';
import { Box, Button, Container, Typography, Paper, List, ListItem, ListItemText, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

function Cart() {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const removeFromCart = (id) => {
    const newCart = cart.filter(c => c.item._id !== id);
    setCart(newCart);
  };

  const total = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>Cart</Typography>
        <List>
          {cart.length === 0 && <Typography>No items in cart.</Typography>}
          {cart.map(({ item, quantity }) => (
            <ListItem key={item._id} secondaryAction={
              <IconButton edge="end" onClick={() => removeFromCart(item._id)}>
                <DeleteIcon />
              </IconButton>
            }>
              <ListItemText
                primary={`${item.name} (x${quantity})`}
                secondary={`₹${item.price} each`}
              />
            </ListItem>
          ))}
        </List>
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6">Total: ₹{total}</Typography>
          <Button variant="contained" color="primary" disabled={cart.length === 0}>Checkout</Button>
        </Box>
      </Paper>
    </Container>
  );
}
export default Cart;
