// ==UserScript==
// @name         Business ID Lookup Tool
// @namespace    http://tampermonkey.net/
// @version      0.2
// @description  Floating bar for Business ID lookups with copy functionality
// @author       You
// @match        https://gamma.console.harmony.a2z.com/savings-agent-simulator/
// @match        https://gamma.console.harmony.a2z.com/savings-agent-simulator/?page=dashboard
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const idDatabase = {
        'A3K7DCWQ36Q9JA': {
            customers: ['A283AM4QW8TSMC', 'AXGLY8GINNJVY', 'A3VFVXCRKS6KSW', 'A10OOQ768KPN7Q', 'A2PTJ7DW7DMNFR', 'AFB9KNRRVEI90', 'A2Y7OOCTWUL8LE', 'A1S1IATPJM7VAG', 'AR5TI2GCKHYHH', 'A39IV3BJQ351G3', 'A2EEJE8B3170BD', 'A22BKIKN1VYQHK', 'A3L7C7IJB25YGS', 'A1W5PHGNL52NPA', 'A2GCQ43BMTNCOI', 'A2OPJL4ZH0OT1C', 'A2BE3OI3C5B01Z', 'A2J4VMAR3IM6UA', 'A3S4NTMF0T7AHP', 'A1RPWWEEW5KQWL', 'A2UWJFKX8WE5JF', 'A38C2MK0V39TG9', 'AH640L9OQB3SW', 'A1EWN1GI5EM2DS', 'A20Y96QJERI0W1', 'A2J05LNVSL2JWK', 'A2DPVDV0WFBXXL', 'ACWI31SQTOUAA', 'A1FXTLC6D8H8MQ', 'A3GIB141TKRDUN', 'A3OS6QMP19GV1I', 'A3IB4F4FQP0KKD', 'A3MKA2QNRVB9AM', 'AFDB2CW6G87CL', 'A2GRCLSPHKVRSA', 'A1SBIJ89XCIGVH'],
            groups: ['AIEU6BM5IGL4X']
        },
        'A175K1DXFDF5B0': {
            customers: ['AQBGJ4L3GTVQJ', 'A3LJ1F2TPJ70BL', 'A3IG5D5J0KB4N1', 'A47SKZOPTKPIS', 'A1ZZYU6ADMN2P9', 'A3O8LU3PG81L5V', 'A2GWFNN4ENYTGA'],
            groups: ['A2XWN3TFPZG5S1']
        },
        'A3MCNOWIYH0UXQ': {
            customers: ['A3LK362W6EX81R'],
            groups: ['A1A035E703KVKW']
        },
        'A17QER4HSTACN3': {
            customers: ['A21VXAPYP7D5NF'],
            groups: ['AU0NOA7SSZPMM']
        },
        'A2H0USUO4F5GQE': {
            customers: ['A2W17IZZM33X29', 'A13XI9NI349T34', 'A1ZUITT6TSW2M6', 'AGRNXV9DZ1NK4'],
            groups: ['A29K4HMKOA7QX8']
        },
        'A7CST20YFVNOG': {
            customers: ['A3L4S9PBLFFQ1S', 'A1TCAZ71R119H1', 'A14E60YKD1TF5A'],
            groups: ['A14ZCH8IFLWS6W']
        },
        'AANIMABGK1O1E': {
            customers: ['A2ZVXZK4DK9R4T', 'A2IVYBD78UFKC5', 'A1W02EX2UCB8JO'],
            groups: ['A3R0PV7U0H4LII']
        },
        'A1L4B7KJ61VGUN': {
            customers: ['A1HJZBZWLZ35UG'],
            groups: ['A27SX26V08BRBB']
        }
    };

    // Create floating bar
    const floatingBar = document.createElement('div');
    floatingBar.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: white;
        border: 1px solid #ccc;
        padding: 10px;
        z-index: 9999;
        box-shadow: 0 0 10px rgba(0,0,0,0.1);
        max-width: 350px;
        font-family: Arial, sans-serif;
        font-size: 12px;
    `;

    // Create select dropdown
    const select = document.createElement('select');
    select.style.width = '100%';
    select.style.marginBottom = '5px';

    // Add default option
    const defaultOption = document.createElement('option');
    defaultOption.text = 'Select Business ID';
    defaultOption.value = '';
    select.appendChild(defaultOption);

    // Add business IDs to dropdown
    Object.keys(idDatabase).forEach(businessId => {
        const option = document.createElement('option');
        option.text = businessId;
        option.value = businessId;
        select.appendChild(option);
    });

    // Create result div
    const resultDiv = document.createElement('div');
    resultDiv.style.cssText = `
        max-height: 200px;
        overflow-y: auto;
        border: 1px solid #eee;
        padding: 5px;
        margin-top: 5px;
    `;

    // Function to copy text to clipboard
    function copyToClipboard(text, button) {
        navigator.clipboard.writeText(text).then(() => {
            // Change button to checkmark temporarily
            const originalHTML = button.innerHTML;
            button.innerHTML = '✓';
            button.style.color = '#4CAF50';
            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.style.color = '';
            }, 1000);
        }).catch(err => {
            console.error('Failed to copy: ', err);
            // Change button to X temporarily
            const originalHTML = button.innerHTML;
            button.innerHTML = '✗';
            button.style.color = '#f44336';
            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.style.color = '';
            }, 1000);
        });
    }

    // Function to create copy button
    function createCopyButton(id) {
        const copyBtn = document.createElement('button');
        copyBtn.innerHTML = '📋';
        copyBtn.title = 'Copy ID';
        copyBtn.style.cssText = `
            margin-left: 5px;
            padding: 2px 5px;
            cursor: pointer;
            border: 1px solid #ccc;
            background: #f0f0f0;
            border-radius: 3px;
            font-size: 10px;
        `;

        copyBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            copyToClipboard(id, copyBtn);
        });

        return copyBtn;
    }

    // Function to auto-fill the Business ID input field
    function autoFillBusinessId(businessId) {
        // Try multiple possible selectors for the business ID input field
        const possibleSelectors = [
            'input[id*="input-rb"]',
            'input[class*="awsui_input"]',
            'input[placeholder*="Customer ID"]',
            'input[aria-autocomplete="list"]',
            'input[value*="A"]'
        ];

        let targetInput = null;

        // Try each selector until we find the input field
        for (const selector of possibleSelectors) {
            const elements = document.querySelectorAll(selector);
            for (const element of elements) {
                // Check if this looks like the business ID input
                if (element.type === 'text' &&
                    (element.placeholder.includes('Customer') ||
                     element.id.includes('input') ||
                     element.className.includes('input'))) {
                    targetInput = element;
                    break;
                }
            }
            if (targetInput) break;
        }

        // If we found the input, fill it with the business ID
        if (targetInput) {
            targetInput.value = businessId;
            targetInput.focus();

            // Trigger events to ensure the page recognizes the change
            targetInput.dispatchEvent(new Event('input', { bubbles: true }));
            targetInput.dispatchEvent(new Event('change', { bubbles: true }));
            targetInput.dispatchEvent(new Event('blur', { bubbles: true }));
        }
    }

    // Add event listener
    select.addEventListener('change', function() {
        const selectedBusiness = idDatabase[this.value];
        if (selectedBusiness) {
            // Auto-fill the Business ID in the input field
            autoFillBusinessId(this.value);
            resultDiv.innerHTML = '';

            // Business ID section
            const businessHeader = document.createElement('div');
            businessHeader.innerHTML = '<strong>Business ID:</strong>';
            businessHeader.style.marginBottom = '5px';
            resultDiv.appendChild(businessHeader);

            const businessIdRow = document.createElement('div');
            businessIdRow.style.cssText = `
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 2px 0;
                border-bottom: 1px solid #f0f0f0;
                margin-bottom: 10px;
            `;

            const businessIdSpan = document.createElement('span');
            businessIdSpan.textContent = this.value;
            businessIdSpan.style.fontFamily = 'monospace';
            businessIdSpan.style.fontWeight = 'bold';
            businessIdSpan.style.color = '#0066cc';

            const businessCopyBtn = createCopyButton(this.value);

            businessIdRow.appendChild(businessIdSpan);
            businessIdRow.appendChild(businessCopyBtn);
            resultDiv.appendChild(businessIdRow);

            // Customer IDs section
            const customerHeader = document.createElement('div');
            customerHeader.innerHTML = '<strong>Customer IDs:</strong>';
            customerHeader.style.marginBottom = '5px';
            resultDiv.appendChild(customerHeader);

            selectedBusiness.customers.forEach(customerId => {
                const idRow = document.createElement('div');
                idRow.style.cssText = `
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 2px 0;
                    border-bottom: 1px solid #f0f0f0;
                `;

                const idSpan = document.createElement('span');
                idSpan.textContent = customerId;
                idSpan.style.fontFamily = 'monospace';

                const copyBtn = createCopyButton(customerId);

                idRow.appendChild(idSpan);
                idRow.appendChild(copyBtn);
                resultDiv.appendChild(idRow);
            });

            // Group IDs section
            const groupHeader = document.createElement('div');
            groupHeader.innerHTML = '<strong>Group IDs:</strong>';
            groupHeader.style.cssText = 'margin-top: 10px; margin-bottom: 5px;';
            resultDiv.appendChild(groupHeader);

            selectedBusiness.groups.forEach(groupId => {
                const idRow = document.createElement('div');
                idRow.style.cssText = `
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 2px 0;
                    border-bottom: 1px solid #f0f0f0;
                `;

                const idSpan = document.createElement('span');
                idSpan.textContent = groupId;
                idSpan.style.fontFamily = 'monospace';

                const copyBtn = createCopyButton(groupId);

                idRow.appendChild(idSpan);
                idRow.appendChild(copyBtn);
                resultDiv.appendChild(idRow);
            });

            // Add "Copy All" buttons
            const copyAllDiv = document.createElement('div');
            copyAllDiv.style.cssText = 'margin-top: 10px; text-align: center;';

            const copyAllCustomersBtn = document.createElement('button');
            copyAllCustomersBtn.textContent = 'Copy All Customers';
            copyAllCustomersBtn.style.cssText = `
                margin: 2px;
                padding: 5px 10px;
                cursor: pointer;
                background: #2196F3;
                color: white;
                border: none;
                border-radius: 3px;
                font-size: 10px;
            `;
            copyAllCustomersBtn.addEventListener('click', () => {
                copyToClipboard(selectedBusiness.customers.join('\n'), copyAllCustomersBtn);
            });

            const copyAllGroupsBtn = document.createElement('button');
            copyAllGroupsBtn.textContent = 'Copy All Groups';
            copyAllGroupsBtn.style.cssText = `
                margin: 2px;
                padding: 5px 10px;
                cursor: pointer;
                background: #FF9800;
                color: white;
                border: none;
                border-radius: 3px;
                font-size: 10px;
            `;
            copyAllGroupsBtn.addEventListener('click', () => {
                copyToClipboard(selectedBusiness.groups.join('\n'), copyAllGroupsBtn);
            });

            copyAllDiv.appendChild(copyAllCustomersBtn);
            copyAllDiv.appendChild(copyAllGroupsBtn);
            resultDiv.appendChild(copyAllDiv);
        } else {
            resultDiv.innerHTML = '';
        }
    });

    // Create minimize/maximize button
    const toggleButton = document.createElement('button');
    toggleButton.innerHTML = '−';
    toggleButton.style.cssText = `
        position: absolute;
        right: 5px;
        top: 5px;
        cursor: pointer;
        border: none;
        background: none;
        font-size: 16px;
        font-weight: bold;
    `;

    let isMinimized = false;
    toggleButton.addEventListener('click', () => {
        if (isMinimized) {
            select.style.display = 'block';
            resultDiv.style.display = 'block';
            toggleButton.innerHTML = '−';
        } else {
            select.style.display = 'none';
            resultDiv.style.display = 'none';
            toggleButton.innerHTML = '+';
        }
        isMinimized = !isMinimized;
    });

    // Add elements to floating bar
    floatingBar.appendChild(toggleButton);
    floatingBar.appendChild(select);
    floatingBar.appendChild(resultDiv);

    // Make floating bar draggable
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;

    floatingBar.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    function dragStart(e) {
        // Only allow dragging when clicking on the floating bar background or header area
        if (e.target === floatingBar || e.target === toggleButton) {
            initialX = e.clientX - floatingBar.offsetLeft;
            initialY = e.clientY - floatingBar.offsetTop;
            isDragging = true;
        }
    }

    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
            floatingBar.style.left = currentX + 'px';
            floatingBar.style.top = currentY + 'px';
            floatingBar.style.right = 'auto'; // Remove right positioning when dragging
        }
    }

    function dragEnd() {
        isDragging = false;
    }

    // Add floating bar to page
    document.body.appendChild(floatingBar);
})();