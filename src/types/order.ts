export interface IOrder {
  orderId: number;
  orderSn: string;
  userId: number;
  totalAmount: number;
  payAmount?: number;
  freightAmount?: number;
  promotionAmount?: number;
  couponAmount?: number;
  payType?: number;
  status: number;
  receiverName?: string;
  receiverPhone?: string;
  receiverProvince?: string;
  receiverCity?: string;
  receiverRegion?: string;
  receiverDetailAddress?: string;
  createTime?: Date;
  updateTime?: Date;
  orderItems: IOrderItem[];
}
export interface IOrderItem {
  id?: number;
  orderId: number;
  productId: number;
  productName?: string;
  productImage?: string;
  productPrice?: number;
  quantity?: number;
  realAmount?: number;
}
