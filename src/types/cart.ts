export interface Cart {
  cartId: number;
  userId: number;
  productId: number;
  productName: string;
  productImage: string;
  productPrice: number;
  quantity: number;
  isChecked: number;
  createTime: Date;
  updateTime: Date;
}
