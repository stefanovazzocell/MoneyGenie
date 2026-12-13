'use strict';

/**
 * The Income class provides a set of tools such as taxable income calculation, bonus calculation, and more 
 */
class Income {
    /**
     * Runs the calculations and sets up the Income class
     * 
     * @param {Number} base_pay the base pay
     * @param {Number} bonus_percentage the bonus percentage
     * @param {Number} stock_grant the stock grant received
     * @param {Number} rrsp_contribution_percentage the rrsp contribution percentage
     * @param {Number} rrsp_matching_percentage the rrsp employer matching percentage
     * @param {Number} espp_contribution_percentage the espp contribution percentage
     * @param {Number} espp_fmv the espp price/fmv percentage
     * @param {Number} additional_income the additional taxable income
     */
    constructor(base_pay, bonus_percentage=0, stock_grant=0, rrsp_contribution_percentage=0, rrsp_matching_percentage=0, espp_contribution_percentage=0, espp_fmv=100, additional_income=0) {
        const non_negative = (v) => (Number.isFinite(v) ? Math.max(0, v) : 0)
        const safe_base_pay = non_negative(base_pay)
        const safe_bonus_percentage = non_negative(bonus_percentage)
        const safe_stock_grant = non_negative(stock_grant)
        const safe_rrsp_contribution_percentage = non_negative(rrsp_contribution_percentage)
        const safe_rrsp_matching_percentage = non_negative(rrsp_matching_percentage)
        const safe_espp_contribution_percentage = non_negative(espp_contribution_percentage)
        const safe_espp_fmv = non_negative(espp_fmv)
        const safe_additional_income = non_negative(additional_income)

        this.stock_grant = safe_stock_grant
        this.bonus = safe_base_pay * safe_bonus_percentage / 100
        this.base_pay = safe_base_pay
        this.salary = safe_base_pay + this.bonus
        this.additional_income = safe_additional_income
        // Calculate the RRSP deduction
        this.rrsp_contribution = this.salary * safe_rrsp_contribution_percentage / 100
        this.rrsp_matching = this.salary * safe_rrsp_matching_percentage / 100
        this.rrsp_total_contribution = this.rrsp_contribution + this.rrsp_matching
        // Calculate the ESPP contribution
        this.espp_contribution = this.salary * safe_espp_contribution_percentage / 100
        this.espp_value = (this.espp_contribution > 0 && safe_espp_fmv > 0) ? (this.espp_contribution * 100 / safe_espp_fmv) : 0
        this.espp_taxable_benefit = Math.max(0, this.espp_value - this.espp_contribution)
        // Calculate gross employment earnings (pre-RRSP, used for CPP/EI)
        this.gross_employment_income = this.salary + this.stock_grant + this.espp_taxable_benefit + this.additional_income
        // Calculate the taxable income
        this.taxable_income = Math.max(0, this.gross_employment_income - this.rrsp_contribution)
        // Calculate the gross income
        this.gross_income_cash = this.salary - this.rrsp_contribution - this.espp_contribution + this.additional_income
        this.gross_income_stock = this.stock_grant + this.espp_value
        this.gross_income_total = this.gross_income_cash + this.gross_income_stock
    }

    /**
     * Updates the UI components
     */
    update_ui() {
        set_elements_text(".base_pay", format_money(this.base_pay))
        set_elements_text(".bonus", format_money(this.bonus))
        set_elements_text(".rrsp_contribution", format_money(this.rrsp_contribution))
        set_elements_text(".rrsp_matching", format_money(this.rrsp_matching))
        set_elements_text(".rrsp_total_contribution", format_money(this.rrsp_total_contribution))
        set_elements_text(".espp_contribution", format_money(this.espp_contribution))
        set_elements_text(".espp_value", format_money(this.espp_value))
        set_elements_text(".stock_grant", format_money(this.stock_grant))
        set_elements_text(".additional_income", format_money(this.additional_income))
        set_elements_text(".gross_income_cash", format_money(this.gross_income_cash))
        set_elements_text(".gross_income_stock", format_money(this.gross_income_stock))
    }
}

if (typeof module !== 'undefined' && module.exports) {
    Object.assign(globalThis, require('./utils.js'));
    module.exports = { Income };
}
