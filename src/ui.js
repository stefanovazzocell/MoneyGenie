'use strict';

// The maximum RRSP increase suggestion in percentage points
const max_rrsp_increase = 12

// The maximum RRSP overall in percentage points
const max_rrsp_value = 15

// A generous estimate of what cost of living is in Canada;
// used to display some insights
const cost_of_living = 50000

// A generous estimate of what cost of (comfortable) living is
// in Canada; used to display some insights
const comfortable_living = 70000

// A generous estimate of what cost of living is in Canada
// while being able to pay for a house in the future
const afford_house = 150000

/**
 * Draws the graphs
 * 
 * @param {Number} base_pay the base pay received
 * @param {Number} bonus the bonus pay received
 * @param {Number} stock_grant the stock grant
 * @param {Number} espp_taxable_benefit the espp taxable benefits (difference between contribution and award)
 * @param {Number} additional_income the additional taxable income
 * @param {Number} rrsp_contribution the rrsp contribution
 * @param {Number} federal_taxes the federal taxes
 * @param {Number} provincial_taxes the provincial taxes
 * @param {Number} cpp_contributions the CPP contributions
 * @param {Number} ei_contributions the EI contributions
 * @param {Number} net_income the net income
 */
function update_graphs(base_pay, bonus=0, stock_grant=0, espp_taxable_benefit=0, additional_income=0, rrsp_contribution=0, federal_taxes=0, provincial_taxes=0, cpp_contributions=0, ei_contributions=0, net_income=0) {
    const pct = (value, total) => (total > 0 ? value * 100 / total : 0)
    const inflow_max = base_pay + bonus + stock_grant + espp_taxable_benefit + additional_income
    set_graph_bar('base_pay', base_pay, pct(base_pay, inflow_max))
    set_graph_bar('bonus', bonus, pct(bonus, inflow_max))
    set_graph_bar('stock_grant', stock_grant, pct(stock_grant, inflow_max))
    set_graph_bar('espp_taxable_benefit', espp_taxable_benefit, pct(espp_taxable_benefit, inflow_max))
    set_graph_bar('additional_income', additional_income, pct(additional_income, inflow_max))
    const outflow_max = rrsp_contribution + federal_taxes + provincial_taxes + cpp_contributions + ei_contributions + net_income
    set_graph_bar('rrsp_contribution', rrsp_contribution, pct(rrsp_contribution, outflow_max))
    set_graph_bar('federal_taxes', federal_taxes, pct(federal_taxes, outflow_max))
    set_graph_bar('provincial_taxes', provincial_taxes, pct(provincial_taxes, outflow_max))
    set_graph_bar('cpp_contributions', cpp_contributions, pct(cpp_contributions, outflow_max))
    set_graph_bar('ei_contributions', ei_contributions, pct(ei_contributions, outflow_max))
    set_graph_bar('net_income', net_income, pct(net_income, outflow_max))
}

/**
 * Estimates the net income with the given parameters (including clamped non-refundable tax credits)
 * 
 * @param {String} province the province postal code (ex: "BC")
 * @param {String} year the tax year (ex: "2026")
 * @param {Number} base_pay the base pay
 * @param {Number} bonus_percentage the bonus percentage
 * @param {Number} stock_grant the stock grant received
 * @param {Number} rrsp_contribution_percentage the rrsp contribution percentage
 * @param {Number} rrsp_matching_percentage the rrsp employer matching percentage
 * @param {Number} espp_contribution_percentage the espp contribution percentage
 * @param {Number} espp_fmv the espp price/fmv percentage
 * @param {Number} additional_income the additional taxable income
 * @param {Boolean} has_partner whether the taxpayer has a spouse or common-law partner
 * @param {Number} partner_net_income partner's net income
 * @returns {Number} estimated net income
 */
function estimate_net_income(province, year, base_pay, bonus_percentage, stock_grant, rrsp_contribution_percentage, rrsp_matching_percentage, espp_contribution_percentage, espp_fmv, additional_income, has_partner=false, partner_net_income=0) {
    // Run calculators
    const income = new Income(base_pay, bonus_percentage, stock_grant, rrsp_contribution_percentage, rrsp_matching_percentage, espp_contribution_percentage, espp_fmv, additional_income)
    const federal_taxes = new FederalTaxes(income.taxable_income, year)
    const provincial_taxes = new ProvincialTaxes(income.taxable_income, province, year)
    const contributions = new Contributions(income.gross_employment_income, year)

    // Non-refundable tax credits (clamped so net taxes never go below 0)
    const safe_partner_income = Number.isFinite(partner_net_income) ? Math.max(0, partner_net_income) : 0
    const partner_credit_applied = has_partner ? Math.max(federal_taxes.basic_personal_amount_applied - safe_partner_income, 0) : 0
    const partner_credit = partner_credit_applied * federal_taxes.lowest_tax_bracket_percentage / 100
    const net_federal_tax = Math.max(0, federal_taxes.total_taxes() - federal_taxes.basic_personal_amount_credit - partner_credit)
    const net_provincial_tax = Math.max(0, provincial_taxes.total_taxes() - provincial_taxes.basic_personal_amount_credit)

    // Calculate
    return income.gross_income_total - net_federal_tax - net_provincial_tax - contributions.get_total()
}

/**
 * Runs all income, tax, contribution, credit, and optimization calculations without touching the DOM.
 *
 * @param {Object} params calculation inputs
 * @returns {Object} full calculation results
 */
function calculate_summary({
    province,
    year,
    base_pay = 0,
    bonus_percentage = 0,
    stock_grant = 0,
    rrsp_contribution_percentage = 0,
    rrsp_matching_percentage = 0,
    espp_contribution_percentage = 0,
    espp_fmv = 100,
    additional_income = 0,
    has_partner = false,
    partner_net_income = 0,
}) {
    const safe_partner_income = (has_partner && Number.isFinite(partner_net_income)) ? Math.max(0, partner_net_income) : 0
    const safe_rrsp_contribution_percentage = Number.isFinite(rrsp_contribution_percentage) ? Math.max(0, rrsp_contribution_percentage) : 0

    // Run calculators
    const income = new Income(base_pay, bonus_percentage, stock_grant, safe_rrsp_contribution_percentage, rrsp_matching_percentage, espp_contribution_percentage, espp_fmv, additional_income)
    const federal_taxes = new FederalTaxes(income.taxable_income, year)
    const provincial_taxes = new ProvincialTaxes(income.taxable_income, province, year)
    const contributions = new Contributions(income.gross_employment_income, year)

    // Partner tax credits
    const partner_credit_applied = has_partner ? Math.max(federal_taxes.basic_personal_amount_applied - safe_partner_income, 0) : 0
    const partner_credit = partner_credit_applied * federal_taxes.lowest_tax_bracket_percentage / 100

    // Clamp non-refundable credits independently so neither net federal nor net provincial tax goes below 0
    const net_federal_tax = Math.max(0, federal_taxes.total_taxes() - federal_taxes.basic_personal_amount_credit - partner_credit)
    const net_provincial_tax = Math.max(0, provincial_taxes.total_taxes() - provincial_taxes.basic_personal_amount_credit)
    const total_tax_credits = (federal_taxes.total_taxes() - net_federal_tax) + (provincial_taxes.total_taxes() - net_provincial_tax)

    // Net income
    const net_income = income.gross_income_total - net_federal_tax - net_provincial_tax - contributions.get_total()
    const net_income_cash = net_income - income.gross_income_stock
    const net_income_stock = net_income - net_income_cash

    // Insights
    const might_save = cost_of_living <= (income.gross_income_cash + safe_partner_income)
    const might_buy_house = afford_house <= (income.gross_income_total + safe_partner_income)

    // Federal RRSP increase tip
    const federal_rrsp_increase_suggestion = income.salary > 0 ? (federal_taxes.highest_tax_bracket_taxed_income * 100 / income.salary) : 0
    const federal_rrsp_estimated_income = estimate_net_income(province, year, base_pay, bonus_percentage, stock_grant, safe_rrsp_contribution_percentage + federal_rrsp_increase_suggestion, rrsp_matching_percentage, espp_contribution_percentage, espp_fmv, additional_income, has_partner, safe_partner_income)
    const federal_rrsp_new_percentage = federal_rrsp_increase_suggestion + safe_rrsp_contribution_percentage
    const federal_rrsp_net_income_increase = net_income - federal_rrsp_estimated_income
    const federal_rrsp_worth_it = (
        income.salary > 0 &&
        federal_rrsp_increase_suggestion > 0 &&
        federal_rrsp_increase_suggestion <= max_rrsp_increase && // We're not increasing the RRSP too much
        (federal_rrsp_estimated_income + safe_partner_income) >= comfortable_living && // We're still providing a comfortable living
        federal_rrsp_new_percentage <= max_rrsp_value && // The RRSP is not too high
        federal_taxes.highest_tax_bracket_percentage > federal_taxes.lowest_tax_bracket_percentage // We're not at the lowest bracket
    )

    // Provincial RRSP increase tip
    const provincial_rrsp_increase_suggestion = income.salary > 0 ? (provincial_taxes.highest_tax_bracket_taxed_income * 100 / income.salary) : 0
    const provincial_rrsp_estimated_income = estimate_net_income(province, year, base_pay, bonus_percentage, stock_grant, safe_rrsp_contribution_percentage + provincial_rrsp_increase_suggestion, rrsp_matching_percentage, espp_contribution_percentage, espp_fmv, additional_income, has_partner, safe_partner_income)
    const provincial_rrsp_new_percentage = provincial_rrsp_increase_suggestion + safe_rrsp_contribution_percentage
    const provincial_rrsp_net_income_increase = net_income - provincial_rrsp_estimated_income
    const provincial_rrsp_worth_it = (
        income.salary > 0 &&
        provincial_rrsp_increase_suggestion > 0 &&
        provincial_rrsp_increase_suggestion <= max_rrsp_increase && // We're not increasing the RRSP too much
        (provincial_rrsp_estimated_income + safe_partner_income) >= comfortable_living && // We're still providing a comfortable living
        provincial_rrsp_new_percentage <= max_rrsp_value && // The RRSP is not too high
        provincial_taxes.highest_tax_bracket_percentage > provincial_taxes.lowest_tax_bracket_percentage // We're not at the lowest bracket
    )

    return {
        income,
        federal_taxes,
        provincial_taxes,
        contributions,
        partner_credit_applied,
        partner_credit,
        net_federal_tax,
        net_provincial_tax,
        total_tax_credits,
        net_income,
        net_income_cash,
        net_income_stock,
        might_save,
        might_buy_house,
        federal_rrsp_increase_suggestion,
        federal_rrsp_net_income_increase,
        federal_rrsp_worth_it,
        provincial_rrsp_increase_suggestion,
        provincial_rrsp_net_income_increase,
        provincial_rrsp_worth_it,
    }
}


/**
 * Re-calculates the taxes and refreshes all the displayed information.
 */
function update_screen() {
    // Retrieve inputs
    const base_pay = get_input_number_value("base_salary_input")
    const bonus_percentage = get_input_number_value("bonus_input")
    const stock_grant = get_input_number_value("stock_grant_input")
    const rrsp_contribution_percentage = get_input_number_value("rrsp_contribution_input")
    const rrsp_matching_percentage = get_input_number_value("rrsp_matching_input")
    const espp_contribution_percentage = get_input_number_value("espp_contribution_input")
    const espp_fmv = get_input_number_value("espp_fmv_input", 100)
    const additional_income = get_input_number_value("additional_income_input")
    const partner_status = document.querySelector("#partner_status").value
    const has_partner = partner_status === "common-law" || partner_status === "married" || partner_status === "yes"
    const partner_net_income = (has_partner ? get_input_number_value("partner_net_income") : 0)
    const year = document.querySelector("#settings_year_input").value
    const province = document.querySelector("#settings_province_input").value

    const summary = calculate_summary({
        province,
        year,
        base_pay,
        bonus_percentage,
        stock_grant,
        rrsp_contribution_percentage,
        rrsp_matching_percentage,
        espp_contribution_percentage,
        espp_fmv,
        additional_income,
        has_partner,
        partner_net_income,
    })

    // Show/hide elements
    show_hide(".if_partner", has_partner)
    show_hide(".if_max_cpp", summary.contributions.maxed_cpp)
    show_hide(".if_max_ei", summary.contributions.maxed_ei)
    show_hide(".if_might_save", summary.might_save)
    show_hide(".if_might_buy_house", summary.might_buy_house)
    show_hide(".if_federal_rrsp_worth_it", summary.federal_rrsp_worth_it)
    show_hide(".if_provincial_rrsp_worth_it", summary.provincial_rrsp_worth_it)

    // Update ui via calculators
    summary.income.update_ui()
    summary.federal_taxes.update_table()
    summary.provincial_taxes.update_table()
    summary.contributions.update_table()

    // Update ui
    set_elements_text(".net_income", format_money(summary.net_income))
    set_elements_text(".net_income_cash", format_money(summary.net_income_cash))
    set_elements_text(".net_income_stock", format_money(summary.net_income_stock))
    set_elements_text(".total_tax_credits", format_money(summary.total_tax_credits))
    set_elements_text(".partner_credit_applied", format_money(summary.partner_credit_applied))
    set_elements_text(".partner_credit", format_money(summary.partner_credit))
    set_elements_text(".federal_rrsp_increase_suggestion", summary.federal_rrsp_increase_suggestion.toFixed(2))
    set_elements_text(".federal_rrsp_net_income_increase", format_money(summary.federal_rrsp_net_income_increase))
    set_elements_text(".provincial_rrsp_increase_suggestion", summary.provincial_rrsp_increase_suggestion.toFixed(2))
    set_elements_text(".provincial_rrsp_net_income_increase", format_money(summary.provincial_rrsp_net_income_increase))

    // Update graphs (using net federal/provincial taxes so tax credits are not double-counted)
    update_graphs(
        summary.income.base_pay,
        summary.income.bonus,
        summary.income.stock_grant,
        summary.income.espp_taxable_benefit,
        summary.income.additional_income,
        summary.income.rrsp_contribution,
        summary.net_federal_tax,
        summary.net_provincial_tax,
        summary.contributions.get_total_cpp(),
        summary.contributions.get_total_ei(),
        summary.net_income
    )
}

/**
 * Executes callback function when page is loaded
 * 
 * @param {Function} callback 
 */
function on_ready(callback) {
    if(document.readyState === 'interactive' || document.readyState === 'complete') {
        callback(); // Callback
    } else document.addEventListener('DOMContentLoaded', callback);
}

if (typeof document !== 'undefined') {
    on_ready(()=>{
        // Make sure we have a default tab open
        if (["#calculation", "#analysis"].indexOf(window.location.hash) == -1) window.location.hash = "#calculation";
        // Focus on salary input
        document.getElementById("base_salary_input").select()

        // Update the screen
        update_screen()
        // Automatically update on input
        document.body.oninput = update_screen
    })
}

if (typeof module !== 'undefined' && module.exports) {
    Object.assign(
        globalThis,
        require('./utils.js'),
        require('./income.js'),
        require('./taxes.js'),
        require('./social_services.js')
    );
    module.exports = {
        update_graphs,
        estimate_net_income,
        calculate_summary,
        update_screen,
    };
}

