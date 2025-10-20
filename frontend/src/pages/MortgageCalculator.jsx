import React, { useState } from 'react'

const MortgageCalculator = () => {
  const [formData, setFormData] = useState({
    homePrice: 350000,
    downPayment: 70000,
    loanTerm: 30,
    interestRate: 4.5,
    propertyTax: 3000,
    homeInsurance: 1200
  })

  const [results, setResults] = useState(null)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: parseFloat(e.target.value) || 0
    })
  }

  const calculateMortgage = (e) => {
    e.preventDefault()
    
    const loanAmount = formData.homePrice - formData.downPayment
    const monthlyInterestRate = (formData.interestRate / 100) / 12
    const numberOfPayments = formData.loanTerm * 12

    // Monthly mortgage payment calculation
    const monthlyPayment = loanAmount * 
      (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) / 
      (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1)

    // Additional monthly costs
    const monthlyTax = formData.propertyTax / 12
    const monthlyInsurance = formData.homeInsurance / 12
    const totalMonthlyPayment = monthlyPayment + monthlyTax + monthlyInsurance

    setResults({
      monthlyPayment: Math.round(monthlyPayment),
      monthlyTax: Math.round(monthlyTax),
      monthlyInsurance: Math.round(monthlyInsurance),
      totalMonthlyPayment: Math.round(totalMonthlyPayment),
      totalInterest: Math.round((monthlyPayment * numberOfPayments) - loanAmount),
      totalCost: Math.round(totalMonthlyPayment * numberOfPayments)
    })
  }

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Mortgage Calculator</h1>
      
      <div style={styles.calculator}>
        <div style={styles.formSection}>
          <h3 style={styles.sectionTitle}>Loan Details</h3>
          <form onSubmit={calculateMortgage}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                Home Price: ${formData.homePrice.toLocaleString()}
              </label>
              <input
                type="range"
                name="homePrice"
                min="50000"
                max="2000000"
                step="5000"
                value={formData.homePrice}
                onChange={handleChange}
                style={styles.slider}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Down Payment: ${formData.downPayment.toLocaleString()} 
                (${Math.round(formData.downPayment/formData.homePrice * 100)}%)
              </label>
              <input
                type="range"
                name="downPayment"
                min="0"
                max={formData.homePrice}
                step="5000"
                value={formData.downPayment}
                onChange={handleChange}
                style={styles.slider}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Loan Term: {formData.loanTerm} years
              </label>
              <input
                type="range"
                name="loanTerm"
                min="10"
                max="30"
                step="5"
                value={formData.loanTerm}
                onChange={handleChange}
                style={styles.slider}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Interest Rate: {formData.interestRate}%
              </label>
              <input
                type="range"
                name="interestRate"
                min="1"
                max="10"
                step="0.1"
                value={formData.interestRate}
                onChange={handleChange}
                style={styles.slider}
              />
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Annual Property Tax</label>
                <input
                  type="number"
                  name="propertyTax"
                  value={formData.propertyTax}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Annual Home Insurance</label>
                <input
                  type="number"
                  name="homeInsurance"
                  value={formData.homeInsurance}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>
            </div>

            <button type="submit" style={styles.calculateButton}>
              Calculate Mortgage
            </button>
          </form>
        </div>

        {results && (
          <div style={styles.resultsSection}>
            <h3 style={styles.sectionTitle}>Monthly Payment Breakdown</h3>
            <div style={styles.resultsCard}>
              <div style={styles.resultItem}>
                <span>Principal & Interest</span>
                <span style={styles.resultAmount}>${results.monthlyPayment.toLocaleString()}</span>
              </div>
              <div style={styles.resultItem}>
                <span>Property Tax</span>
                <span style={styles.resultAmount}>${results.monthlyTax.toLocaleString()}</span>
              </div>
              <div style={styles.resultItem}>
                <span>Home Insurance</span>
                <span style={styles.resultAmount}>${results.monthlyInsurance.toLocaleString()}</span>
              </div>
              <div style={styles.divider}></div>
              <div style={styles.resultItem}>
                <strong>Total Monthly Payment</strong>
                <strong style={styles.totalAmount}>${results.totalMonthlyPayment.toLocaleString()}</strong>
              </div>
            </div>

            <div style={styles.summaryCard}>
              <h4>Loan Summary</h4>
              <div style={styles.summaryItem}>
                <span>Total Interest Paid</span>
                <span>${results.totalInterest.toLocaleString()}</span>
              </div>
              <div style={styles.summaryItem}>
                <span>Total of {formData.loanTerm * 12} Payments</span>
                <span>${results.totalCost.toLocaleString()}</span>
              </div>
              <div style={styles.summaryItem}>
                <span>Loan Amount</span>
                <span>${(formData.homePrice - formData.downPayment).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '2rem 0',
    maxWidth: '1000px'
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '2rem',
    color: '#2c3e50',
    textAlign: 'center'
  },
  calculator: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '3rem',
    alignItems: 'start'
  },
  formSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  sectionTitle: {
    fontSize: '1.5rem',
    marginBottom: '1.5rem',
    color: '#34495e'
  },
  formGroup: {
    marginBottom: '1.5rem'
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#2c3e50'
  },
  slider: {
    width: '100%',
    height: '8px',
    borderRadius: '5px',
    background: '#ddd',
    outline: 'none'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem'
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem'
  },
  calculateButton: {
    width: '100%',
    backgroundColor: '#3498db',
    color: 'white',
    padding: '1rem 2rem',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease'
  },
  resultsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  resultsCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  resultItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 0',
    borderBottom: '1px solid #eee'
  },
  resultAmount: {
    fontWeight: 'bold',
    color: '#2c3e50'
  },
  totalAmount: {
    fontSize: '1.2rem',
    color: '#e74c3c'
  },
  divider: {
    height: '2px',
    backgroundColor: '#3498db',
    margin: '1rem 0'
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  summaryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.5rem 0',
    borderBottom: '1px solid #eee'
  }
}

export default MortgageCalculator