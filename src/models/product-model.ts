export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

export const products: Product[] = [
  { id: 1, name: "Laptop Gaming", price: 15000000, stock: 10 },
  { id: 2, name: "Mouse Wireless", price: 250000, stock: 50 },
];