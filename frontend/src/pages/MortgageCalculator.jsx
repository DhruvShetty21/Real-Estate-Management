import React, {useState} from 'react';
import Navbar from '../components/Navbar';

export default function MortgageCalculator(){
  const [price, setPrice] = useState(5000000);
  const [down, setDown] = useState(500000);
  const [rate, setRate] = useState(7.5);
  const [years, setYears] = useState(20);

  const monthlyPayment = () => {
    const principal = price - down;
    const monthlyRate = rate / 100 / 12;
    const n = years * 12;
    if(monthlyRate === 0) return principal / n;
    const x = Math.pow(1 + monthlyRate, n);
    return (principal * monthlyRate * x) / (x - 1);
  };

  return (
    <div>
      <Navbar />
      <main style={{padding:'1rem'}}>
        <h2>Mortgage Calculator</h2>
        <div>
          <label>Price: </label><input type='number' value={price} onChange={e=>setPrice(+e.target.value)} />
        </div>
        <div>
          <label>Down Payment: </label><input type='number' value={down} onChange={e=>setDown(+e.target.value)} />
        </div>
        <div>
          <label>Interest Rate (annual %): </label><input type='number' value={rate} onChange={e=>setRate(+e.target.value)} />
        </div>
        <div>
          <label>Years: </label><input type='number' value={years} onChange={e=>setYears(+e.target.value)} />
        </div>
        <h3>Monthly Payment: ₹{monthlyPayment().toFixed(2)}</h3>
      </main>
    </div>
  );
}
