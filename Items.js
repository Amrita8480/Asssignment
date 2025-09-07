import React, { useEffect, useState } from 'react';
import { Box, Button, Card, CardContent, CardMedia, Container, Grid, TextField, Typography, MenuItem, Paper } from '@mui/material';

const categories = ['Electronics', 'Clothing', 'Books', 'Other'];

function Items() {
  const [items, setItems] = useState([]);
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

  const fetchItems = async () => {
    let url = '/api/items?';
    if (price) url += `price=${price}&`;
    if (category) url += `category=${category}&`;
    const res = await fetch(url);
    const data = await res.json();
    setItems(data);
  };

  useEffect(() => { fetchItems(); }, [price, category]);

  const addToCart = (item) => {
    const existing = cart.find(c => c.item._id === item._id);
    let newCart;
    if (existing) {
      newCart = cart.map(c => c.item._id === item._id ? { ...c, quantity: c.quantity + 1 } : c);
    } else {
      newCart = [...cart, { item, quantity: 1 }];
    }
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  return (
    <Container sx={{ mt: 4 }}>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6">Filters</Typography>
        <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
          <TextField label="Max Price" type="number" value={price} onChange={e => setPrice(e.target.value)} />
          <TextField label="Category" select value={category} onChange={e => setCategory(e.target.value)} sx={{ minWidth: 120 }}>
            <MenuItem value="">All</MenuItem>
            {categories.map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
          </TextField>
        </Box>
      </Paper>
      <Grid container spacing={3}>
        {items.map(item => (
          <Grid item xs={12} sm={6} md={4} key={item._id}>
            <Card>
              {item.image && <CardMedia component="img" height="140" image={item.image} alt={item.name} />}
              <CardContent>
                <Typography variant="h6">{item.name}</Typography>
                <Typography color="text.secondary">{item.category}</Typography>
                <Typography>₹{item.price}</Typography>
                <Typography variant="body2">{item.description}</Typography>
                <Button variant="contained" sx={{ mt: 1 }} onClick={() => addToCart(item)}>Add to Cart</Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}
export default Items;
