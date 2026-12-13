'use strict';

// https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/canadian-income-tax-rates-individuals-current-previous-years.html

// Federal tax brackets
const federal_brackets = {
    "2027": {
        "brackets": [
            [60044, 14],
            [120088, 20.5],
            [186157, 26],
            [265203, 29],
            [Infinity, 33],
        ],
        "basic_personal_amount": 16879,
        "alt_basic_personal_amount": 15214,
        "alt_basic_personal_amount_ge": 265203,
    },
    "2026": {
        "brackets": [
            [58523, 14],
            [117045, 20.5],
            [181440, 26],
            [258482, 29],
            [Infinity, 33],
        ],
        "basic_personal_amount": 16452,
        "alt_basic_personal_amount": 14829,
        "alt_basic_personal_amount_ge": 258482,
    },
    "2025": {
        "brackets": [
            [57375, 14.5],
            [114750, 20.5],
            [177882, 26],
            [253414, 29],
            [Infinity, 33],
        ],
        "basic_personal_amount": 16129,
        "alt_basic_personal_amount": 14538,
        "alt_basic_personal_amount_ge": 253414,
    },
    "2024": {
        "brackets": [
            [55867, 15],
            [111733, 20.5],
            [173205, 26],
            [246752, 29],
            [Infinity, 33],
        ],
        "basic_personal_amount": 15705,
        "alt_basic_personal_amount": 14156,
        "alt_basic_personal_amount_ge": 246752,
    },
    "2023": {
        "brackets": [
            [53359, 15],
            [106717, 20.5],
            [165430, 26],
            [235675, 29],
            [Infinity, 33],
        ],
        "basic_personal_amount": 14398,
        "alt_basic_personal_amount": 13520,
        "alt_basic_personal_amount_ge": 235675,
    }
}

// Provincial basic personal amounts
const provincial_basic_personal_amount = {
    "2027": {
        "NL": 15495,
        "PE": 15000,
        "NS": 12350,
        "NB": 14019,
        "ON": 13261,
        "MB": 15780,
        "SK": 21411,
        "AB": 23225,
        "BC": 13216,
        "YT": 16879,
        "NT": 18672,
        "NU": 20170,
    },
    "2026": {
        "NL": 13094,
        "PE": 15000,
        "NS": 11932,
        "NB": 13664,
        "ON": 12989,
        "MB": 15780,
        "SK": 20381,
        "AB": 22769,
        "BC": 13216,
        "YT": 16452,
        "NT": 18198,
        "NU": 19659,
    },
    "2025": {
        "NL": 11067,
        "PE": 14650,
        "NS": 11744,
        "NB": 13396,
        "ON": 12747,
        "MB": 15780,
        "SK": 19491,
        "AB": 22323,
        "BC": 12932,
        "YT": 16129,
        "NT": 17842,
        "NU": 19274,
    },
    "2024": {
        "NL": 10382,
        "PE": 12750,
        "NS": 8481,
        "NB": 12458,
        "ON": 11865,
        "MB": 15000,
        "SK": 17661,
        "AB": 21003,
        "BC": 11981,
        "YT": 15000,
        "NT": 16593,
        "NU": 17925,
    },
    "2023": {
        "NL": 9803,
        "PE": 11250,
        "NS": 8481,
        "NB": 11720,
        "ON": 11141,
        "MB": 10145,
        "SK": 16615,
        "AB": 19814,
        "BC": 11302,
        "YT": 14398,
        "NT": 15609,
        "NU": 16862,
    }
}

// Provincial tax brackets
const provincial_brackets = {
    "2027": {
        "NL": [
            [46152, 8.7],
            [92303, 14.5],
            [164792, 15.8],
            [230710, 17.8],
            [294734, 19.8],
            [589469, 20.8],
            [1178938, 21.3],
            [Infinity, 21.8]
        ],
        "PE": [
            [33928, 9.5],
            [65820, 13.47],
            [106890, 16.6],
            [142520, 17.62],
            [200000, 19],
            [Infinity, 20]
        ],
        "NS": [
            [32080, 8.79],
            [64160, 14.95],
            [100827, 16.67],
            [162624, 17.5],
            [Infinity, 21]
        ],
        "NB": [
            [53693, 9.4],
            [107388, 14],
            [198902, 16],
            [Infinity, 19.5]
        ],
        "ON": [
            [55023, 5.05],
            [110049, 9.15],
            [150000, 11.16],
            [220000, 12.16],
            [Infinity, 13.16]
        ],
        "MB": [
            [47000, 10.8],
            [100000, 12.75],
            [Infinity, 17.4]
        ],
        "SK": [
            [55950, 10.5],
            [159856, 12.5],
            [Infinity, 14.5]
        ],
        "AB": [
            [62424, 8],
            [157344, 10],
            [188813, 12],
            [251750, 13],
            [377625, 14],
            [Infinity, 15]
        ],
        "BC": [
            [50363, 5.6],
            [100728, 7.7],
            [115648, 10.5],
            [140430, 12.29],
            [190405, 14.7],
            [265545, 16.8],
            [Infinity, 20.5]
        ],
        "YT": [
            [60044, 6.4],
            [120088, 9],
            [186157, 10.9],
            [500000, 12.8],
            [Infinity, 15]
        ],
        "NT": [
            [54381, 5.9],
            [108765, 8.6],
            [176827, 12.2],
            [Infinity, 14.05]
        ],
        "NU": [
            [57252, 4],
            [114503, 7],
            [186156, 9],
            [Infinity, 11.5]
        ],
    },
    "2026": {
        "NL": [
            [44678, 8.7],
            [89354, 14.5],
            [159528, 15.8],
            [223340, 17.8],
            [285319, 19.8],
            [570638, 20.8],
            [1141275, 21.3],
            [Infinity, 21.8]
        ],
        "PE": [
            [33928, 9.5],
            [65820, 13.47],
            [106890, 16.6],
            [142520, 17.62],
            [200000, 19],
            [Infinity, 20]
        ],
        "NS": [
            [30995, 8.79],
            [61991, 14.95],
            [97417, 16.67],
            [157124, 17.5],
            [Infinity, 21]
        ],
        "NB": [
            [52333, 9.4],
            [104666, 14],
            [193861, 16],
            [Infinity, 19.5]
        ],
        "ON": [
            [53891, 5.05],
            [107785, 9.15],
            [150000, 11.16],
            [220000, 12.16],
            [Infinity, 13.16]
        ],
        "MB": [
            [47000, 10.8],
            [100000, 12.75],
            [Infinity, 17.4]
        ],
        "SK": [
            [54532, 10.5],
            [155805, 12.5],
            [Infinity, 14.5]
        ],
        "AB": [
            [61200, 8],
            [154259, 10],
            [185111, 12],
            [246813, 13],
            [370220, 14],
            [Infinity, 15]
        ],
        "BC": [
            [50363, 5.6],
            [100728, 7.7],
            [115648, 10.5],
            [140430, 12.29],
            [190405, 14.7],
            [265545, 16.8],
            [Infinity, 20.5]
        ],
        "YT": [
            [58523, 6.4],
            [117045, 9],
            [181440, 10.9],
            [500000, 12.8],
            [Infinity, 15]
        ],
        "NT": [
            [53003, 5.9],
            [106009, 8.6],
            [172346, 12.2],
            [Infinity, 14.05]
        ],
        "NU": [
            [55801, 4],
            [111602, 7],
            [181439, 9],
            [Infinity, 11.5]
        ],
    },
    "2025": {
        "NL": [
            [44192, 8.7],
            [88382, 14.5],
            [157792, 15.8],
            [220910, 17.8],
            [282214, 19.8],
            [564429, 20.8],
            [1128858, 21.3],
            [Infinity, 21.8]
        ],
        "PE": [
            [33328, 9.5],
            [64656, 13.47],
            [105000, 16.6],
            [140000, 17.62],
            [Infinity, 19],
        ],
        "NS": [
            [30507, 8.79],
            [61015, 14.95],
            [95883, 16.67],
            [154650, 17.5],
            [Infinity, 21]
        ],
        "NB": [
            [51306, 9.4],
            [102614, 14],
            [190060, 16],
            [Infinity, 19.5]
        ],
        "ON": [
            [52886, 5.05],
            [105775, 9.15],
            [150000, 11.16],
            [220000, 12.16],
            [Infinity, 13.16]
        ],
        "MB": [
            [47000, 10.8],
            [100000, 12.75],
            [Infinity, 17.4]
        ],
        "SK": [
            [53463, 10.5],
            [152750, 12.5],
            [Infinity, 14.5]
        ],
        "AB": [
            [60000, 8],
            [151234, 10],
            [181481, 12],
            [241974, 13],
            [362961, 14],
            [Infinity, 15]
        ],
        "BC": [
            [49279, 5.06],
            [98560, 7.7],
            [113158, 10.5],
            [137407, 12.29],
            [186306, 14.7],
            [259829, 16.8],
            [Infinity, 20.5]
        ],
        "YT": [
            [57375, 6.4],
            [114750, 9],
            [177882, 10.9],
            [500000, 12.8],
            [Infinity, 15]
        ],
        "NT": [
            [51964, 5.9],
            [103930, 8.6],
            [168967, 12.2],
            [Infinity, 14.05]
        ],
        "NU": [
            [54707, 4],
            [109413, 7],
            [177881, 9],
            [Infinity, 11.5]
        ],
    },
    "2024": {
        "NL": [
            [43198, 8.7],
            [86395, 14.5],
            [154244, 15.8],
            [215943, 17.8],
            [275870, 19.8],
            [551739, 20.8],
            [1103478, 21.3],
            [Infinity, 21.8]
        ],
        "PE": [
            [32656, 9.65],
            [64313, 13.63],
            [105000, 16.65],
            [140000, 18],
            [Infinity, 18.75],
        ],
        "NS": [
            [29590, 8.79],
            [59180, 14.95],
            [93000, 16.67],
            [150000, 17.5],
            [Infinity, 21]
        ],
        "NB": [
            [49958, 9.4],
            [99916, 14],
            [185064, 16],
            [Infinity, 19.5]
        ],
        "ON": [
            [51446, 5.05],
            [102894, 9.15],
            [150000, 11.16],
            [220000, 12.16],
            [Infinity, 13.16]
        ],
        "MB": [
            [47000, 10.8],
            [100000, 12.75],
            [Infinity, 17.4]
        ],
        "SK": [
            [52057, 10.5],
            [148734, 12.5],
            [Infinity, 14.5]
        ],
        "AB": [
            [148269, 10],
            [177922, 12],
            [237230, 13],
            [355845, 14],
            [Infinity, 15]
        ],
        "BC": [
            [47937, 5.06],
            [95875, 7.7],
            [110076, 10.5],
            [133664, 12.29],
            [181232, 14.7],
            [252752, 16.8],
            [Infinity, 20.5]
        ],
        "YT": [
            [55867, 6.4],
            [111733, 9],
            [173205, 10.9],
            [500000, 12.8],
            [Infinity, 15]
        ],
        "NT": [
            [50597, 5.9],
            [101198, 8.6],
            [164525, 12.2],
            [Infinity, 14.05]
        ],
        "NU": [
            [53268, 4],
            [106537, 7],
            [173205, 9],
            [Infinity, 11.5]
        ],
    },
    "2023": {
        "NL": [
            [41457, 8.7],
            [82913, 14.5],
            [148027, 15.8],
            [207239, 17.8],
            [264750, 19.8],
            [529500, 20.8],
            [1059000, 21.3],
            [Infinity, 21.8]
        ],
        "PE": [
            [31984, 9.8],
            [63969, 13.8],
            [Infinity, 16.7]
        ],
        "NS": [
            [29590, 8.79],
            [59180, 14.95],
            [93000, 16.67],
            [150000, 17.5],
            [Infinity, 21]
        ],
        "NB": [
            [47715, 9.4],
            [95431, 14],
            [176756, 16],
            [Infinity, 19.5]
        ],
        "ON": [
            [49231, 5.05],
            [98463, 9.15],
            [150000, 11.16],
            [220000, 12.16],
            [Infinity, 13.16]
        ],
        "MB": [
            [36842, 10.8],
            [79625, 12.75],
            [Infinity, 17.4]
        ],
        "SK": [
            [49720, 10.5],
            [142058, 12.5],
            [Infinity, 14.5]
        ],
        "AB": [
            [142292, 10],
            [170751, 12],
            [227668, 13],
            [341502, 14],
            [Infinity, 15]
        ],
        "BC": [
            [45654, 5.06],
            [91310, 7.7],
            [104835, 10.5],
            [127299, 12.29],
            [172602, 14.7],
            [240716, 16.8],
            [Infinity, 20.5]
        ],
        "YT": [
            [53359, 6.4],
            [106717, 9],
            [165430, 10.9],
            [500000, 12.8],
            [Infinity, 15]
        ],
        "NT": [
            [48326, 5.9],
            [96655, 8.6],
            [157139, 12.2],
            [Infinity, 14.05]
        ],
        "NU": [
            [50877, 4],
            [101754, 7],
            [165429, 9],
            [Infinity, 11.5]
        ],
    }
}

/**
 * Federal taxes calculator
 */
class FederalTaxes {
    /**
     * Calculates the taxes for the given year on a taxable_income
     * and constructs a FederalTaxes object
     * 
     * @param {Number} taxable_income the total taxable income to consider
     * @param {String} year the tax year (ex: "2026")
     */
    constructor(taxable_income, year) {
        // Fetch the bucket
        const federal_info = federal_brackets[year]
        if (!federal_info) {
            throw `Can't calculate federal taxes for year "${year}"`
        }
        const [
            brackets,
            basic_personal_amount,
            alt_basic_personal_amount,
            alt_basic_personal_amount_ge] = [
                federal_info["brackets"],
                federal_info["basic_personal_amount"],
                federal_info["alt_basic_personal_amount"],
                federal_info["alt_basic_personal_amount_ge"]]

        taxable_income = Number.isFinite(taxable_income) ? Math.max(0, taxable_income) : 0

        // Calculate the tax credits
        this.basic_personal_amount = (taxable_income < alt_basic_personal_amount_ge ? basic_personal_amount : alt_basic_personal_amount)
        this.basic_personal_amount_applied = Math.min(this.basic_personal_amount, taxable_income)
        this.lowest_tax_bracket_percentage = brackets[0][1]
        this.basic_personal_amount_credit = this.basic_personal_amount_applied * this.lowest_tax_bracket_percentage / 100

        // Calculate the taxes
        this.total = 0 // The total taxes to be paid
        this.income = [] // The income in a given bracket
        this.percentage = [] // The percentages applied in a given bracket
        this.taxes = [] // The taxes for a given bracket
        
        let last_upper_limit = 0
        for (let i = 0; i < brackets.length; i++) {
            // Calculate taxes
            const bracket_upper_limit = brackets[i][0]
            const bracket_percentage = brackets[i][1]
            const bracket_size = bracket_upper_limit - last_upper_limit
            const taxed_income = Math.min(bracket_size, taxable_income)
            const tax = taxed_income * bracket_percentage / 100
            this.highest_tax_bracket_percentage = bracket_percentage
            this.highest_tax_bracket_taxed_income = taxed_income
            // Store results
            this.total += tax
            this.income.push(format_money(taxed_income))
            this.percentage.push(`${bracket_percentage}%`)
            this.taxes.push(format_money(tax))
            // Update for next iteration
            taxable_income -= taxed_income
            if (taxable_income <= 0) break
            last_upper_limit = bracket_upper_limit
        }

        this.total_str = format_money(this.total)
    }

    /**
     * 
     * @returns total federal taxes to be paid
     */
    total_taxes() {
        return this.total
    }

    /**
     * Returns the table row for this federal tax calculator
     * 
     * @returns an array of html element
     */
    get_table_rows() {
        const table_row_template = document.getElementById("taxes_table_row").content
        const table_rows = []
        for (let i = 0; i < this.income.length; i++) {
            const row_element = table_row_template.cloneNode(true).querySelector("tr");
            row_element.querySelector(".amount").textContent = this.income[i]
            row_element.querySelector(".bracket").textContent = this.percentage[i]
            row_element.querySelector(".tax").textContent = this.taxes[i]
            table_rows.push(row_element)
        }
        return table_rows
    }

    /**
     * Updates the UI to show the federal taxes
     */
    update_table() {
        const federal_taxes_table = document.querySelector("#federal_taxes_table")
        const federal_taxes_table_header = document.querySelector("#federal_taxes_header")
        const federal_taxes_table_footer = document.querySelector("#federal_taxes_footer")
        // Update table
        federal_taxes_table.replaceChildren(federal_taxes_table_header, ...this.get_table_rows(), federal_taxes_table_footer)
        // Update totals
        set_elements_text(".federal_taxes_total", this.total_str)
        set_elements_text(".federal_basic_personal_amount", format_money(this.basic_personal_amount))
        set_elements_text(".federal_basic_personal_amount_applied", format_money(this.basic_personal_amount_applied))
        set_elements_text(".federal_basic_personal_amount_credit", format_money(this.basic_personal_amount_credit))
        set_elements_text(".federal_highest_tax_bracket", this.highest_tax_bracket_percentage)
        set_elements_text(".federal_highest_tax_bracket_income", format_money(this.highest_tax_bracket_taxed_income))
    }
}

/**
 * Provincial taxes calculator
 */
class ProvincialTaxes {
    /**
     * Calculates the taxes for the given year on a taxable_income
     * and constructs a ProvincialTaxes object
     * 
     * @param {Number} taxable_income the total taxable income to consider
     * @param {String} province the province postal code (ex: "BC")
     * @param {String} year the tax year (ex: "2026")
     */
    constructor(taxable_income, province, year) {
        // Fetch the bucket
        const year_brackets = provincial_brackets[year]
        if (!year_brackets) {
            throw `Can't calculate provincial taxes for year "${year}"`
        }
        const brackets = year_brackets[province]
        if (!brackets) {
            throw `Can't calculate provincial taxes for year "${year}" and province "${province}"`
        }
        // Fetch the provincial_basic_personal_amount
        const year_provincial_basic_personal_amount = provincial_basic_personal_amount[year]
        if (!year_provincial_basic_personal_amount) {
            throw `Can't calculate provincial basic personal amount for year "${year}"`
        }
        const basic_personal_amount = year_provincial_basic_personal_amount[province]
        if (!basic_personal_amount) {
            throw `Can't calculate provincial basic personal amount for year "${year}" and province "${province}"`
        }

        taxable_income = Number.isFinite(taxable_income) ? Math.max(0, taxable_income) : 0

        // Calculate the tax credits
        this.basic_personal_amount = basic_personal_amount
        this.basic_personal_amount_applied = Math.min(this.basic_personal_amount, taxable_income)
        this.lowest_tax_bracket_percentage = brackets[0][1]
        this.basic_personal_amount_credit = this.basic_personal_amount_applied * this.lowest_tax_bracket_percentage / 100

        // Calculate the taxes
        this.total = 0 // The total taxes to be paid
        this.income = [] // The income in a given bracket
        this.percentage = [] // The percentages applied in a given bracket
        this.taxes = [] // The taxes for a given bracket
        
        let last_upper_limit = 0
        for (let i = 0; i < brackets.length; i++) {
            // Calculate taxes
            const bracket_upper_limit = brackets[i][0]
            const bracket_percentage = brackets[i][1]
            const bracket_size = bracket_upper_limit - last_upper_limit
            const taxed_income = Math.min(bracket_size, taxable_income)
            const tax = taxed_income * bracket_percentage / 100
            this.highest_tax_bracket_percentage = bracket_percentage
            this.highest_tax_bracket_taxed_income = taxed_income
            // Store results
            this.total += tax
            this.income.push(format_money(taxed_income))
            this.percentage.push(`${bracket_percentage}%`)
            this.taxes.push(format_money(tax))
            // Update for next iteration
            taxable_income -= taxed_income
            if (taxable_income <= 0) break
            last_upper_limit = bracket_upper_limit
        }

        this.total_str = format_money(this.total)
    }

    /**
     * 
     * @returns total provincial taxes to be paid
     */
    total_taxes() {
        return this.total
    }

    /**
     * Returns the table row for this provincial tax calculator
     * 
     * @returns an array of html element
     */
    get_table_rows() {
        const table_row_template = document.getElementById("taxes_table_row").content
        const table_rows = []
        for (let i = 0; i < this.income.length; i++) {
            const row_element = table_row_template.cloneNode(true).querySelector("tr");
            row_element.querySelector(".amount").textContent = this.income[i]
            row_element.querySelector(".bracket").textContent = this.percentage[i]
            row_element.querySelector(".tax").textContent = this.taxes[i]
            table_rows.push(row_element)
        }
        return table_rows
    }

    /**
     * Updates the UI to show the provincial taxes
     */
    update_table() {
        const provincial_taxes_table = document.querySelector("#provincial_taxes_table")
        const provincial_taxes_table_header = document.querySelector("#provincial_taxes_header")
        const provincial_taxes_table_footer = document.querySelector("#provincial_taxes_footer")
        // Update table
        provincial_taxes_table.replaceChildren(provincial_taxes_table_header, ...this.get_table_rows(), provincial_taxes_table_footer)
        // Update totals
        set_elements_text(".provincial_taxes_total", this.total_str)
        set_elements_text(".provincial_basic_personal_amount", format_money(this.basic_personal_amount))
        set_elements_text(".provincial_basic_personal_amount_applied", format_money(this.basic_personal_amount_applied))
        set_elements_text(".provincial_basic_personal_amount_credit", format_money(this.basic_personal_amount_credit))
        set_elements_text(".provincial_highest_tax_bracket", this.highest_tax_bracket_percentage)
        set_elements_text(".provincial_highest_tax_bracket_income", format_money(this.highest_tax_bracket_taxed_income))
    }
}

if (typeof module !== 'undefined' && module.exports) {
    Object.assign(globalThis, require('./utils.js'));
    module.exports = {
        federal_brackets,
        provincial_basic_personal_amount,
        provincial_brackets,
        FederalTaxes,
        ProvincialTaxes,
    };
}
