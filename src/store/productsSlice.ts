import type { IProduct } from '../types/interfaces';
import productsData from '../data/products.json';
import { createSlice } from '@reduxjs/toolkit';

const initialState: { items: IProduct[] } = { items: productsData };

export const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
});
