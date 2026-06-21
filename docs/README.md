# Indian GST Invoice Calculator

A state-of-the-art, professional-grade single page billing tool compliant with Indian GST requirements. It features premium styling, floating grids, multi-theme presets, auto-saving business profiles, and precise tax calculations.

## Directory Structure

```
gst-invoice-calculator/
│── index.html          # Main HTML structure and configuration forms
│── css/
│   └── style.css       # Complete layout, components styling, theme presets, and print typography
│── js/
│   └── script.js       # Core calculator logic, validation, LocalStorage, and words engine
│── assets/
│   ├── images/         # Brand logos, backgrounds, or stamp signatures (created by user)
│   ├── fonts/          # Embedded typography resources
│   └── screenshots/    # Application visuals
└── docs/
    └── README.md       # Technical manual and feature walkthrough (this file)
```

## Key Features

1. **Compliant Tax Calculation**: Computes GST splits dynamically. Supports **Intra-State Supply** (CGST + SGST) and **Inter-State Supply** (IGST).
2. **Indian Number System Word Engine**: A customized currency text output engine that turns monetary numbers into precise Indian text (Rupees and Paise Only, utilizing Lakhs/Crores grouping).
3. **Trade Discounts & Logistics Surcharges**: Factors trade discounts directly into taxable bases before calculating taxes, and supports separate packaging/shipping fees.
4. **Auto-Saving Profiles (LocalStorage)**: Automatically caches company name, address, phone numbers, banking payment details, and terms.
5. **Theme Customizer**: Four built-in, highly-refined design themes:
   - **Midnight Navy & Saffron** (Default)
   - **Forest Emerald** (Clean Green)
   - **Warm Amber** (Warm Orange/Gold)
   - **Dark Slate** (Full Dark Mode)
6. **Print & PDF Layout**: Optimized print stylesheets hide setup columns and format the document cleanly onto standard A4 paper size, with headers, signatures, and totals formatted for print outputs.
7. **HSN/SAC Validation**: Support for tracking goods & services classifications per line item.
8. **GSTIN Checker**: Simple validation format verification highlighting status borders.

## Calculation Engine

$$\text{Item Subtotal} = \text{Qty} \times \text{Rate}$$
$$\text{Item Taxable Base} = \text{Item Subtotal} - \left(\text{Item Subtotal} \times \frac{\text{Discount \%}}{100}\right)$$
$$\text{Item GST Surcharge} = \text{Item Taxable Base} \times \frac{\text{GST \%}}{100}$$
$$\text{Item Total Amount} = \text{Item Taxable Base} + \text{Item GST Surcharge}$$

$$\text{Taxable Subtotal} = \sum \text{Item Taxable Base}$$
$$\text{Total GST Surcharge} = \sum \text{Item GST Surcharge}$$
$$\text{Grand Total} = \text{Taxable Subtotal} + \text{Total GST Surcharge} + \text{Shipping/Packaging Fees}$$

## Setup and Run Local Server

This application can be previewed by opening the `index.html` file in any modern web browser. To use storage features and local servers:

1. Start a python web server at the project directory:
   ```bash
   python -m http.server 8000
   ```
2. Open `http://localhost:8000/` in your browser.
3. Edit details in the left panel. The live invoice layout will render in the right panel immediately.
4. Press `⬇ Save PDF / Print` to save it as a digital PDF file or send it to a physical printer.
