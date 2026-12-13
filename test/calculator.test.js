'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
    format_money,
    format_number,
} = require('../src/utils.js');
const { Income } = require('../src/income.js');
const {
    federal_brackets,
    provincial_basic_personal_amount,
    provincial_brackets,
    FederalTaxes,
    ProvincialTaxes,
} = require('../src/taxes.js');
const {
    cpp_rates,
    ei_rates,
    Contributions,
} = require('../src/social_services.js');
const {
    update_graphs,
    estimate_net_income,
    calculate_summary,
} = require('../src/ui.js');

const YEARS = ['2023', '2024', '2025', '2026', '2027'];
const PROVINCES = ['NL', 'PE', 'NS', 'NB', 'ON', 'MB', 'SK', 'AB', 'BC', 'YT', 'NT', 'NU'];

function assertClose(actual, expected, epsilon = 0.01, message) {
    assert.ok(
        Math.abs(actual - expected) <= epsilon,
        message || `Expected ${actual} to be within ${epsilon} of ${expected}`
    );
}

test('tax and contribution tables are structurally valid for all years and provinces', () => {
    for (const year of YEARS) {
        assert.ok(federal_brackets[year], `Missing federal brackets for ${year}`);
        const fed = federal_brackets[year].brackets;
        assert.equal(fed[fed.length - 1][0], Infinity, `Federal ${year} top bracket must end with Infinity`);
        for (let i = 1; i < fed.length; i++) {
            assert.ok(fed[i][0] > fed[i - 1][0], `Federal ${year} thresholds must strictly increase`);
        }

        assert.ok(provincial_basic_personal_amount[year], `Missing provincial BPAs for ${year}`);
        assert.ok(provincial_brackets[year], `Missing provincial brackets for ${year}`);
        for (const prov of PROVINCES) {
            const bpa = provincial_basic_personal_amount[year][prov];
            assert.ok(Number.isFinite(bpa) && bpa > 0, `Invalid BPA for ${year} ${prov}`);
            const brackets = provincial_brackets[year][prov];
            assert.ok(Array.isArray(brackets) && brackets.length >= 3, `Missing brackets for ${year} ${prov}`);
            assert.equal(
                brackets[brackets.length - 1][0],
                Infinity,
                `${year} ${prov} top bracket must end with Infinity`
            );
            for (let i = 1; i < brackets.length; i++) {
                assert.ok(
                    brackets[i][0] > brackets[i - 1][0],
                    `${year} ${prov} bracket thresholds must strictly increase`
                );
            }
        }

        assert.ok(cpp_rates[year], `Missing CPP rates for ${year}`);
        assert.equal(cpp_rates[year][0].name, 'CPP Basic Exemption', `${year} CPP exemption label typo`);
        assert.ok(ei_rates[year], `Missing EI rates for ${year}`);
    }
});

test('2025 tax data fixes: PEI Infinity, provincial BPAs, federal 14.5%/29%, AB 8%, YT 12.8%, MB frozen', () => {
    // PEI 2025 top bracket taxes income above $140,000 at 19%
    const pe140 = new ProvincialTaxes(140000, 'PE', '2025');
    const pe200 = new ProvincialTaxes(200000, 'PE', '2025');
    assertClose(pe200.total_taxes() - pe140.total_taxes(), 60000 * 0.19);

    // 2025 provincial BPAs (no 16129 placeholders except YT which matches federal)
    assert.equal(provincial_basic_personal_amount['2025'].NB, 13396);
    assert.equal(provincial_basic_personal_amount['2025'].ON, 12747);
    assert.equal(provincial_basic_personal_amount['2025'].MB, 15780);
    assert.equal(provincial_basic_personal_amount['2025'].SK, 19491);
    assert.equal(provincial_basic_personal_amount['2025'].NU, 19274);
    assert.equal(provincial_basic_personal_amount['2025'].NS, 11744);
    assert.equal(provincial_basic_personal_amount['2025'].PE, 14650);
    assert.equal(provincial_basic_personal_amount['2025'].YT, 16129);

    // Federal 2025 blended lowest rate (14.5%) and statutory 4th bracket (29%)
    assert.equal(federal_brackets['2025'].brackets[0][1], 14.5);
    assert.equal(federal_brackets['2025'].brackets[3][1], 29);
    assert.equal(federal_brackets['2024'].brackets[3][1], 29);
    assert.equal(federal_brackets['2023'].brackets[3][1], 29);

    // Alberta 2025 8% lowest bracket up to $60,000
    const ab60 = new ProvincialTaxes(60000, 'AB', '2025');
    assertClose(ab60.total_taxes(), 60000 * 0.08);

    // Yukon 2025 & 2024 statutory 12.8% up to $500,000 (no 12.93% double-count)
    assert.deepEqual(provincial_brackets['2025'].YT[3], [500000, 12.8]);
    assert.deepEqual(provincial_brackets['2024'].YT[3], [500000, 12.8]);

    // Manitoba 2025 frozen brackets
    assert.deepEqual(provincial_brackets['2025'].MB, [[47000, 10.8], [100000, 12.75], [Infinity, 17.4]]);
});

test('2026 and 2027 federal, provincial, CPP/CPP2, and EI calculations match CRA rates', () => {
    // 2026 CPP/CPP2 & EI maximums
    const c2026 = new Contributions(100000, '2026');
    assertClose(c2026.get_total_cpp(), 4230.45 + 416.00);
    assertClose(c2026.get_total_ei(), 1123.07);
    assert.equal(c2026.maxed_cpp, true);
    assert.equal(c2026.maxed_ei, true);

    // 2027 CPP/CPP2 & EI maximums
    const c2027 = new Contributions(100000, '2027');
    assertClose(c2027.get_total_cpp(), 4209.00 + 428.00);
    assertClose(c2027.get_total_ei(), 1161.12);
    assert.equal(c2027.maxed_cpp, true);
    assert.equal(c2027.maxed_ei, true);

    // 2026 & 2027 federal lowest bracket is 14%
    const f2026 = new FederalTaxes(50000, '2026');
    assertClose(f2026.total_taxes(), 50000 * 0.14);
    assertClose(f2026.basic_personal_amount_credit, 16452 * 0.14);

    const f2027 = new FederalTaxes(50000, '2027');
    assertClose(f2027.total_taxes(), 50000 * 0.14);
    assertClose(f2027.basic_personal_amount_credit, 16879 * 0.14);

    // 2026 & 2027 BC lowest bracket 5.6%
    const bc2026 = new ProvincialTaxes(50000, 'BC', '2026');
    assertClose(bc2026.total_taxes(), 50000 * 0.056);
});

test('FederalTaxes applies reduced alt_basic_personal_amount for high earners', () => {
    const high2025 = new FederalTaxes(300000, '2025');
    assert.equal(high2025.basic_personal_amount, 14538);
    assert.equal(high2025.basic_personal_amount_applied, 14538);
    assertClose(high2025.basic_personal_amount_credit, 14538 * 0.145);

    const high2026 = new FederalTaxes(300000, '2026');
    assert.equal(high2026.basic_personal_amount, 14829);
    assert.equal(high2026.basic_personal_amount_applied, 14829);
    assertClose(high2026.basic_personal_amount_credit, 14829 * 0.14);

    const high2027 = new FederalTaxes(300000, '2027');
    assert.equal(high2027.basic_personal_amount, 15214);
    assert.equal(high2027.basic_personal_amount_applied, 15214);
    assertClose(high2027.basic_personal_amount_credit, 15214 * 0.14);
});

test('maxed_cpp is true at exact top CPP ceiling and false just below it', () => {
    assert.equal(new Contributions(81200, '2025').maxed_cpp, true);
    assert.equal(new Contributions(81199.99, '2025').maxed_cpp, false);
    assert.equal(new Contributions(85000, '2026').maxed_cpp, true);
    assert.equal(new Contributions(84999.99, '2026').maxed_cpp, false);
    assert.equal(new Contributions(87400, '2027').maxed_cpp, true);
    assert.equal(new Contributions(87399.99, '2027').maxed_cpp, false);
});

test('ESPP handles default espp_fmv=100 and espp_fmv=0 without NaN', () => {
    const incDefault = new Income(100000);
    assert.equal(incDefault.espp_value, 0);
    assert.equal(incDefault.espp_taxable_benefit, 0);
    assert.equal(incDefault.taxable_income, 100000);

    const incZeroFmv = new Income(100000, 0, 0, 0, 0, 0, 0, 0);
    assert.equal(incZeroFmv.espp_value, 0);
    assert.equal(incZeroFmv.espp_taxable_benefit, 0);
    assert.ok(Number.isFinite(incZeroFmv.taxable_income));

    const incZeroFmvWithContrib = new Income(100000, 0, 0, 0, 0, 10, 0, 0);
    assert.equal(incZeroFmvWithContrib.espp_value, 0);
    assert.equal(incZeroFmvWithContrib.espp_taxable_benefit, 0);
    assert.ok(Number.isFinite(incZeroFmvWithContrib.taxable_income));

    const incDiscount = new Income(100000, 0, 0, 0, 0, 10, 85, 0);
    assertClose(incDiscount.espp_contribution, 10000);
    assertClose(incDiscount.espp_value, 10000 * 100 / 85);
    assertClose(incDiscount.espp_taxable_benefit, incDiscount.espp_value - 10000);
});

test('negative and non-finite inputs are clamped to 0 across utilities and calculators', () => {
    assert.equal(format_number('', 100), 100);
    assert.equal(format_number('abc', 42), 42);
    assert.equal(format_number(Infinity, 0), 0);
    assert.equal(format_money(-0), '0.00 $');
    assert.equal(format_money(12345.6), "12'345.60 $");

    const negIncome = new Income(-50000, -10, -1000, -5, -5, -5, -10, -500);
    assert.equal(negIncome.base_pay, 0);
    assert.equal(negIncome.taxable_income, 0);
    assert.equal(negIncome.gross_income_total, 0);

    const negFed = new FederalTaxes(-10000, '2026');
    assert.equal(negFed.total_taxes(), 0);
    assert.equal(negFed.basic_personal_amount_credit, 0);

    const negProv = new ProvincialTaxes(-10000, 'ON', '2026');
    assert.equal(negProv.total_taxes(), 0);
    assert.equal(negProv.basic_personal_amount_credit, 0);

    const negContrib = new Contributions(-10000, '2026');
    assert.equal(negContrib.get_total(), 0);
});

test('non-refundable tax credits are clamped so net_income never exceeds gross_income', () => {
    const summary = calculate_summary({
        province: 'BC',
        year: '2026',
        base_pay: 10000,
        has_partner: true,
        partner_net_income: 0,
    });
    assert.equal(summary.net_federal_tax, 0);
    assert.equal(summary.net_provincial_tax, 0);
    assert.ok(summary.net_income <= summary.income.gross_income_total);
    assertClose(
        summary.net_income,
        summary.income.gross_income_total - summary.contributions.get_total()
    );
});

test('CPP and EI are calculated on gross employment earnings (pre-RRSP)', () => {
    const noRrsp = calculate_summary({
        province: 'BC',
        year: '2026',
        base_pay: 70000,
        rrsp_contribution_percentage: 0,
    });
    const withRrsp = calculate_summary({
        province: 'BC',
        year: '2026',
        base_pay: 70000,
        rrsp_contribution_percentage: 10,
    });
    assertClose(withRrsp.contributions.get_total_cpp(), noRrsp.contributions.get_total_cpp());
    assertClose(withRrsp.contributions.get_total_ei(), noRrsp.contributions.get_total_ei());
    assert.ok(withRrsp.net_federal_tax < noRrsp.net_federal_tax);
    assert.ok(withRrsp.net_provincial_tax < noRrsp.net_provincial_tax);

    // estimate_net_income matches calculate_summary.net_income
    const est = estimate_net_income('BC', '2026', 70000, 0, 0, 10, 0, 0, 100, 0, false, 0);
    assertClose(est, withRrsp.net_income);
});

test('RRSP optimization uses income.salary denominator and provincial lowest bracket threshold', () => {
    // Ontario 2026: 1st bracket <= $53,891 (5.05%), 2nd bracket <= $107,785 (9.15%).
    // At $115,000, highest ON bracket is 11.16% (< 14% federal lowest rate!),
    // with $7,215 in the 11.16% bracket -> 7215 / 115000 * 100 = 6.27% of salary.
    const onSummary = calculate_summary({
        province: 'ON',
        year: '2026',
        base_pay: 115000,
    });
    assertClose(
        onSummary.provincial_rrsp_increase_suggestion,
        (115000 - 107785) * 100 / 115000
    );
    assert.equal(onSummary.provincial_rrsp_worth_it, true);
    assert.ok(onSummary.provincial_rrsp_net_income_increase > 0);

    // Negative or NaN rrsp_contribution_percentage must behave identically to 0
    for (const invalidRrsp of [-10, NaN, Infinity]) {
        const sanitized = calculate_summary({
            province: 'ON',
            year: '2026',
            base_pay: 115000,
            rrsp_contribution_percentage: invalidRrsp,
        });
        assertClose(sanitized.provincial_rrsp_net_income_increase, onSummary.provincial_rrsp_net_income_increase);
        assert.equal(sanitized.provincial_rrsp_worth_it, onSummary.provincial_rrsp_worth_it);
        assertClose(sanitized.federal_rrsp_net_income_increase, onSummary.federal_rrsp_net_income_increase);
        assert.equal(sanitized.federal_rrsp_worth_it, onSummary.federal_rrsp_worth_it);
    }
});

test('graph inflow equals outflow (no credit double-counting) and zero income has no NaN', () => {
    const summary = calculate_summary({
        province: 'ON',
        year: '2026',
        base_pay: 95000,
        bonus_percentage: 10,
        stock_grant: 10000,
        rrsp_contribution_percentage: 5,
        espp_contribution_percentage: 10,
        espp_fmv: 85,
        additional_income: 2000,
    });
    const inflow = summary.income.base_pay + summary.income.bonus + summary.income.stock_grant + summary.income.espp_taxable_benefit + summary.income.additional_income;
    const outflow = summary.income.rrsp_contribution + summary.net_federal_tax + summary.net_provincial_tax + summary.contributions.get_total_cpp() + summary.contributions.get_total_ei() + summary.net_income;
    assertClose(inflow, outflow);

    // Zero income edge case in calculate_summary and update_graphs
    const zero = calculate_summary({ province: 'BC', year: '2026', base_pay: 0 });
    assert.equal(zero.net_income, 0);
    assert.equal(zero.federal_rrsp_increase_suggestion, 0);
    assert.equal(zero.provincial_rrsp_increase_suggestion, 0);
    assert.equal(zero.federal_rrsp_worth_it, false);
    assert.equal(zero.provincial_rrsp_worth_it, false);

    // Verify update_graphs never passes NaN when all inputs are 0
    const recorded = [];
    const origSetGraphBar = globalThis.set_graph_bar;
    globalThis.set_graph_bar = (name, value, pct) => recorded.push({ name, value, pct });
    try {
        update_graphs(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    } finally {
        globalThis.set_graph_bar = origSetGraphBar;
    }
    assert.equal(recorded.length, 11);
    for (const entry of recorded) {
        assert.equal(entry.pct, 0, `Expected 0% for ${entry.name}, got ${entry.pct}`);
        assert.ok(Number.isFinite(entry.pct));
    }
});

test('src/index.html has 2026/2027 years, unique partner values, additional income row, and safe external links', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.html'), 'utf8');

    // All target="_blank" links must include rel="noopener noreferrer"
    const blankLinks = html.match(/<a\b[^>]*target="_blank"[^>]*>/g) || [];
    assert.ok(blankLinks.length >= 6, 'Expected at least 6 external links');
    for (const link of blankLinks) {
        assert.match(link, /rel="noopener noreferrer"/, `Missing rel="noopener noreferrer" on ${link}`);
    }

    // #partner_status options must have unique values
    const partnerSelect = html.match(/<select id="partner_status"[\s\S]*?<\/select>/);
    assert.ok(partnerSelect, 'Missing #partner_status select');
    const partnerValues = [...partnerSelect[0].matchAll(/value="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(partnerValues).size, partnerValues.length, 'Duplicate values in #partner_status');

    // #settings_year_input must include all supported years
    const yearSelect = html.match(/<select id="settings_year_input"[\s\S]*?<\/select>/);
    assert.ok(yearSelect, 'Missing #settings_year_input select');
    for (const year of YEARS) {
        assert.match(yearSelect[0], new RegExp(`value="${year}"`), `Missing year option ${year}`);
    }

    // Additional taxable income row in Income table
    assert.match(html, /class="additional_income"/);
});
