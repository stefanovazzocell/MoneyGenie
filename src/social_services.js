'use strict';

// https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html

const cpp_rates = {
    "2027": [
        {
            'name': "CPP Basic Exemption",
            'rate': 0,
            'ceiling': 3500,
        },
        {
            'name': "CPP",
            'rate': 5.75,
            'ceiling': 76700,
        },
        {
            'name': "CPP2",
            'rate': 4,
            'ceiling': 87400,
        },
    ],
    "2026": [
        {
            'name': "CPP Basic Exemption",
            'rate': 0,
            'ceiling': 3500,
        },
        {
            'name': "CPP",
            'rate': 5.95,
            'ceiling': 74600,
        },
        {
            'name': "CPP2",
            'rate': 4,
            'ceiling': 85000,
        },
    ],
    "2025": [
        {
            'name': "CPP Basic Exemption",
            'rate': 0,
            'ceiling': 3500,
        },
        {
            'name': "CPP",
            'rate': 5.95,
            'ceiling': 71300,
        },
        {
            'name': "CPP2",
            'rate': 4,
            'ceiling': 81200,
        },
    ],
    "2024": [
        {
            'name': "CPP Basic Exemption",
            'rate': 0,
            'ceiling': 3500,
        },
        {
            'name': "CPP",
            'rate': 5.95,
            'ceiling': 68500,
        },
        {
            'name': "CPP2",
            'rate': 4,
            'ceiling': 73200,
        },
    ],
    "2023": [
        {
            'name': "CPP Basic Exemption",
            'rate': 0,
            'ceiling': 3500,
        },
        {
            'name': "CPP",
            'rate': 5.95,
            'ceiling': 66600,
        },
    ]
}

// https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/employment-insurance-ei/ei-premium-rates-maximums.html

const ei_rates = {
    "2027":  {
        'employee_rate': 1.64,
        'max_employee_contribution': 1161.12,
    },
    "2026":  {
        'employee_rate': 1.63,
        'max_employee_contribution': 1123.07,
    },
    "2025":  {
        'employee_rate': 1.64,
        'max_employee_contribution': 1077.48,
    },
    "2024":  {
        'employee_rate': 1.66,
        'max_employee_contribution': 1049.12,
    },
    "2023":  {
        'employee_rate': 1.63,
        'max_employee_contribution': 1002.45,
    }
}

/**
 * Contributions (CPP + EI) calculator
 */
class Contributions {
    /**
     * Calculates the contributions for the given year on gross employment earnings
     * and constructs a Contributions object
     * 
     * @param {Number} gross_employment_income the gross employment earnings to consider (pre-RRSP)
     * @param {String} year the tax year (ex: "2026")
     */
    constructor(gross_employment_income, year) {
        // Fetch the bucket
        const cpp_rate = cpp_rates[year]
        if (!cpp_rate) {
            throw `Can't calculate cpp contributions for the year "${year}"`
        }
        const ei_rate_requested = ei_rates[year]
        if (!ei_rate_requested) {
            throw `Can't calculate ei contributions for the year "${year}"`
        }
        const [ei_rate, ei_max_contribution] = [ei_rate_requested["employee_rate"], ei_rate_requested["max_employee_contribution"]]

        const initial_income = Number.isFinite(gross_employment_income) ? Math.max(0, gross_employment_income) : 0
        let remaining_income = initial_income

        // Calculate EI contributions
        this.ei_total = Math.min((initial_income * ei_rate / 100), ei_max_contribution) // Total EI contributions
        this.ei_income = Math.min(initial_income, (ei_max_contribution * 100 / ei_rate))
        this.maxed_ei = (ei_max_contribution * 100 / ei_rate) <= initial_income

        // Calculate CPP contributions
        this.cpp_total = 0 // Total CPP contributions
        this.item = [] // The item added/subtracted
        this.income = [] // The income in a given bracket
        this.percentage = [] // The percentages applied in a given bracket
        this.contributions = [] // The taxes for a given bracket

        let last_cpp_ceiling = 0
        for (let i = 0; i < cpp_rate.length; i++) {
            // Calculate CPP
            const cpp_ceiling = cpp_rate[i]["ceiling"]
            const cpp_rate_percentage = cpp_rate[i]["rate"]
            const bracket_size = cpp_ceiling - last_cpp_ceiling
            const contributed_income = Math.min(bracket_size, remaining_income)
            const contribution = contributed_income * cpp_rate_percentage / 100
            // Store results
            this.cpp_total += contribution
            this.item.push(cpp_rate[i]["name"])
            this.income.push(format_money(contributed_income))
            this.percentage.push(`${cpp_rate_percentage}%`)
            this.contributions.push(format_money(contribution))
            // Update for next iteration
            remaining_income -= contributed_income
            if (remaining_income <= 0) break
            last_cpp_ceiling = cpp_ceiling
        }
        
        // Check if we're at or over the max CPP contribution
        const max_cpp_ceiling = cpp_rate[cpp_rate.length - 1]["ceiling"]
        this.maxed_cpp = initial_income >= max_cpp_ceiling

        // Add EI
        this.item.push("EI (Employment Insurance)")
        this.income.push(format_money(this.ei_income))
        this.percentage.push(`${ei_rate}%`)
        this.contributions.push(format_money(this.ei_total))

        // Formatting
        this.cpp_total_fmt = format_money(this.cpp_total)
        this.ei_total_fmt = format_money(this.ei_total)
        this.total_fmt = format_money(this.cpp_total+this.ei_total)
    }

    /**
     * 
     * @returns total contributions to be paid
     */
    get_total() {
        return this.cpp_total + this.ei_total
    }

    /**
     * 
     * @returns total CPP contributions to be paid
     */
    get_total_cpp() {
        return this.cpp_total
    }

    /**
     * 
     * @returns total EI contributions to be paid
     */
    get_total_ei() {
        return this.ei_total
    }

    /**
     * Returns the table rows for this contributions
     * 
     * @returns an array of html element
     */
    get_table_rows() {
        const table_row_template = document.getElementById("contributions_table_row").content
        const table_rows = []
        for (let i = 0; i < this.item.length; i++) {
            const row_element = table_row_template.cloneNode(true).querySelector("tr");
            row_element.querySelector(".item").textContent = this.item[i]
            row_element.querySelector(".amount").textContent = this.income[i]
            row_element.querySelector(".bracket").textContent = this.percentage[i]
            row_element.querySelector(".tax").textContent = this.contributions[i]
            table_rows.push(row_element)
        }
        return table_rows
    }

    /**
     * Updates the UI to show the contributions
     */
    update_table() {
        const contributions_table = document.querySelector("#contributions_table")
        const contributions_table_header = document.querySelector("#contributions_header")
        const contributions_table_footer = document.querySelector("#contributions_footer")
        // Update table
        contributions_table.replaceChildren(contributions_table_header, ...this.get_table_rows(), contributions_table_footer)
        // Update totals
        set_elements_text(".contributions_total", this.total_fmt)
        set_elements_text(".cpp_total", this.cpp_total_fmt)
        set_elements_text(".ei_total", this.ei_total_fmt)
    }
}

if (typeof module !== 'undefined' && module.exports) {
    Object.assign(globalThis, require('./utils.js'));
    module.exports = {
        cpp_rates,
        ei_rates,
        Contributions,
    };
}

