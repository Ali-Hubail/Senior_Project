type Tx = {
  id: string;
  name: string;
  date: string;
  amount: number;
  status: "deposit" | "withdrawal";
  description: string;
  invoiceUrl: string;
};

export default Tx;
