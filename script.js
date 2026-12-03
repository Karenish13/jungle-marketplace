
const app = document.querySelector('#app');

/* SAMPLE MARKETPLACE LISTINGS */

const seed = [
    {
        id: 1,
        type: 'Phone',
        brand: 'Apple',
        model: 'iPhone 13',
        condition: 'Damaged',
        part: 'Display',
        price: 85,
        report: {
            Display: 'Fail',
            Camera: 'Pass',
            Battery: 'Pass',
            Charging: 'Pass',
            Audio: 'Pass',
            Buttons: 'Pass'
        }
    },
    {
        id: 2,
        type: 'Tablet',
        brand: 'Apple',
        model: 'iPad 9',
        condition: 'Good',
        part: 'Whole device',
        price: 140,
        report: {
            Display: 'Pass',
            Camera: 'Pass',
            Battery: 'Pass',
            Charging: 'Pass',
            Audio: 'Pass',
            Buttons: 'Pass'
        }
    },
    {
        id: 3,
        type: 'Phone',
        brand: 'Samsung',
        model: 'Galaxy S22',
        condition: 'Fair',
        part: 'Camera',
        price: 95,
        report: {
            Display: 'Fail',
            Camera: 'Pass',
            Battery: 'Pass',
            Charging: 'Pass',
            Audio: 'Pass',
            Buttons: 'Pass'
        }
    }
];

/* LOCAL STORAGE */

let data;

try {
    data = JSON.parse(localStorage.getItem('jungleDemo'));
} catch {}

data = data || {
    listings: seed,
    orders: [],
    notices: []
};

let draft = {};
let filter = {};

const save = () => {
    localStorage.setItem('jungleDemo', JSON.stringify(data));
};

const esc = s => String(s ?? '').replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c])
);

const money = n => '$' + Number(n).toFixed(2);

/* PAGE DISPLAY */

const show = (title, html) => {
    app.innerHTML = `<h1>${title}</h1>${html}`;
    window.scrollTo(0, 0);
};

const btn = (label, action, cls = '') => `
    <button class="${cls}" onclick="${action}">
        ${label}
    </button>
`;

const field = (name, label, opts) => `
    <label for="${name}">${label}</label>

    ${opts
        ? `<select id="${name}" name="${name}">
            ${opts.map(x => `<option>${esc(x)}</option>`).join('')}
           </select>`
        : `<input id="${name}" name="${name}" required>`
    }
`;

const form = (fields, handler, label = 'Continue') => `
    <form class="panel"
        onsubmit="event.preventDefault();
        ${handler}(Object.fromEntries(new FormData(this)))">

        ${fields}

        <button type="submit">${label}</button>

    </form>
`;

/* HOME PAGE */

function home() {
    show('Welcome to JUNGLE', `

        <p>
            Give unused devices a second life.
            Find compatible parts and make informed purchases.
        </p>

        <div class="grid">

            <section class="panel">
                <h2>Sell a device</h2>
                <p>Assess functionality and create a listing.</p>
                ${btn('Start selling', 'sell()')}
            </section>

            <section class="panel">
                <h2>Buy a device or part</h2>
                <p>Find compatible devices and review their condition.</p>
                ${btn('Find compatible devices', 'buy()')}
            </section>

        </div>

        <p class="notice">
            Interactive demonstration.
            No real payments, diagnostic tests or shipments.
        </p>

    `);
}

/* SELLER: DEVICE INFORMATION */

function sell() {

    draft = {};

    show('Sell a device',

        form(

            field('type', 'Device type', [
                'Phone',
                'Tablet'
            ])

            + field('brand', 'Brand', [
                'Apple',
                'Samsung',
                'Google',
                'Other'
            ])

            + field('model', 'Exact model'),

            'condition'
        )
    );
}

/* SELLER: CONDITION QUESTIONNAIRE */

function condition(v) {

    Object.assign(draft, v);

    show('Condition questionnaire',

        form(

            field('condition', 'Overall condition', [
                'Good',
                'Fair',
                'Damaged',
                'Not working'
            ])

            + field('damage', 'Visible damage', [
                'None',
                'Cracked screen',
                'Body damage',
                'Other'
            ])

            + field('water', 'Water exposure', [
                'No',
                'Yes',
                'Unknown'
            ])

            + field('lock', 'Activation lock removed?', [
                'Yes',
                'No',
                'Unknown'
            ])

            + field('part', 'Available part', [
                'Whole device',
                'Display',
                'Battery',
                'Camera',
                'Charging',
                'Audio',
                'Buttons'
            ]),

            'diagnostics'
        )
    );
}

/* SELLER: DEVICE DIAGNOSTICS */

const tests = [
    'Display',
    'Camera',
    'Battery',
    'Charging',
    'Audio',
    'Buttons'
];

function diagnostics(v) {

    Object.assign(draft, v);

    show('Device diagnostics', `

        <p class="notice">
            Simulated test results for the prototype.
            Choose a result for each component.
        </p>

        ${form(

            tests.map(t =>
                field(t, t, [
                    'Pass',
                    'Fail',
                    'Not tested'
                ])
            ).join(''),

            'report',
            'Generate diagnostic report'
        )}

    `);
}

/* SELLER: DIAGNOSTIC REPORT */

function report(v) {

    draft.report = v;

    let passed = Object.values(v)
        .filter(x => x === 'Pass').length;

    draft.price = Math.max(
        15,
        passed * 20 + (draft.condition === 'Good' ? 30 : 0)
    );

    show('Review diagnostic report', `

        <section class="panel">

            <h2>
                ${esc(draft.brand)} ${esc(draft.model)}
            </h2>

            ${reportHTML(draft)}

            ${btn(
                'Print / save report as PDF',
                'window.print()',
                'secondary'
            )}

        </section>

        <section class="panel">

            <h2>Suggested price: ${money(draft.price)}</h2>

            <p class="muted">
                Illustrative estimate based on selected
                condition and test results, not market pricing.
            </p>

            <label for="price">Listing price ($)</label>

            <input
                id="price"
                type="number"
                min="1"
                value="${draft.price}"
            >

            ${btn(
                'Accept price and review listing',
                'review()'
            )}

        </section>

    `);
}

function reportHTML(d) {

    return `

        <p>Condition: ${esc(d.condition)}</p>

        <p class="tag">
            Demo diagnostic report · self reported
        </p>

        ${Object.entries(d.report || {}).map(([k, v]) => `
            <p>${esc(k)}: <b>${esc(v)}</b></p>
        `).join('')}

    `;
}

/* SELLER: REVIEW LISTING */

function review() {

    let p = Number(document.querySelector('#price').value);

    if (!Number.isFinite(p) || p <= 0) {
        alert('Enter a valid price');
        return;
    }

    draft.price = p;

    show('Review your listing', `

        <section class="panel">

            <h2>${esc(draft.model)}</h2>

            <p>
                ${esc(draft.part)} · ${esc(draft.condition)}
            </p>

            <p class="price">${money(p)}</p>

            ${reportHTML(draft)}

            ${btn('Publish listing', 'publish()')}

            ${btn(
                'Adjust price',
                'report(draft.report)',
                'secondary'
            )}

        </section>

    `);
}

/* SELLER: PUBLISH LISTING */

function publish() {

    data.listings.push({
        ...draft,
        id: Date.now(),
        mine: true
    });

    save();

    show('Listing published', `

        <p>Your device is now available in the marketplace.</p>

        ${btn('Manage my listings', 'listings()')}

        ${btn('Return home', 'home()', 'secondary')}

    `);
}

/* BUYER: COMPATIBILITY QUESTIONNAIRE */

function buy() {

    show('Compatibility questionnaire',

        form(

            field('type', 'Device type', [
                'Any',
                'Phone',
                'Tablet'
            ])

            + field(
                'model',
                'Exact model (enter Any to browse all)'
            )

            + field('part', 'Part needed', [
                'Any',
                'Whole device',
                'Display',
                'Battery',
                'Camera',
                'Charging',
                'Audio',
                'Buttons'
            ]),

            'browse',
            'Find compatible listings'
        )
    );
}

/* BUYER: MATCHING LISTINGS */

function browse(v) {

    filter = v || filter;

    let results = data.listings.filter(d =>

        !d.sold

        && (
            filter.type === 'Any'
            || !filter.type
            || d.type === filter.type
        )

        && (
            !filter.model
            || filter.model.toLowerCase() === 'any'
            || d.model.toLowerCase()
                === filter.model.trim().toLowerCase()
        )

        && (
            filter.part === 'Any'
            || !filter.part
            || d.part === filter.part
            || d.part === 'Whole device'
            || d.report?.[filter.part] === 'Pass'
        )
    );

    show('Matching listings', `

        <p class="muted">
            Model matches are preliminary.
            Confirm exact part compatibility before purchasing.
        </p>

        ${btn(
            'Change questionnaire',
            'buy()',
            'secondary'
        )}

        <div class="grid">

            ${results.map(d => `

                <section class="panel">

                    <div class="device">
                        ${d.type === 'Phone' ? '📱' : '▣'}
                    </div>

                    <h2>${esc(d.model)}</h2>

                    <p>
                        ${esc(d.condition)} · ${esc(d.part)}
                    </p>

                    <p class="price">${money(d.price)}</p>

                    ${btn('View device', `detail(${d.id})`)}

                </section>

            `).join('') ||
                '<p>No matching devices. Try changing your questionnaire.</p>'
            }

        </div>

    `);
}

/* BUYER: REVIEW DEVICE DETAILS */

function detail(id) {

    let d = data.listings.find(x => x.id === id);

    show('Device details', `

        <section class="panel">

            <h2>${esc(d.brand)} ${esc(d.model)}</h2>

            <p class="price">${money(d.price)}</p>

            ${reportHTML(d)}

            <p>
                Review the results and decide whether
                this device meets your needs.
            </p>

            ${btn(
                'Suitable — continue to checkout',
                `checkout(${id})`
            )}

            ${btn(
                'Not suitable — keep browsing',
                'browse()',
                'secondary'
            )}

        </section>

    `);
}

/* BUYER: CHECKOUT */

function checkout(id) {

    let d = data.listings.find(x => x.id === id);

    show('Checkout', `

        <section class="panel">

            <h2>${esc(d.model)}</h2>

            <p>Total: ${money(d.price)}</p>

            <p class="notice">
                Demo checkout.
                Do not enter real payment or personal information.
            </p>

            ${btn(
                'Confirm simulated purchase',
                `purchase(${id})`
            )}

        </section>

    `);
}

/* PURCHASE CONFIRMATION */

function purchase(id) {

    let d = data.listings.find(x => x.id === id);

    if (d.sold) return profile();

    d.sold = true;

    let o = {
        id: Date.now(),
        device: { ...d },
        status: 0
    };

    data.orders.push(o);

    data.notices.push(
        'Purchase confirmed. Demo receipt created for ' + d.model
    );

    save();

    show('Purchase confirmed', `

        <section class="panel">

            <h2>Demo receipt</h2>

            <p>Order #${o.id}</p>

            <p>${esc(d.model)} · ${money(d.price)}</p>

            <p>
                Confirmation email preview created.
                No email was sent.
            </p>

            ${btn('View my purchase', 'orders(false)')}

        </section>

    `);
}

/* USER PROFILE */

function profile() {

    show('Your profile', `

        <div class="panel">

            ${[
                'My Listings',
                'My Sales',
                'My Purchases',
                'Notifications',
                'Payment Methods',
                'Shipping Addresses',
                'Help and Support'
            ].map((x, i) => `

                <p>
                    ${btn(x, [
                        'listings()',
                        'orders(true)',
                        'orders(false)',
                        'notices()',
                        'placeholder(0)',
                        'placeholder(1)',
                        'placeholder(2)'
                    ][i], 'secondary')}
                </p>

            `).join('')}

        </div>

    `);
}

/* SELLER: MANAGE LISTINGS */

function listings() {

    show('My listings',

        data.listings.filter(d => d.mine).map(d => `

            <section class="panel">

                <h2>${esc(d.model)}</h2>

                <p>
                    ${money(d.price)} ·
                    ${d.sold ? 'Sold' : 'Active'}
                </p>

                ${!d.sold
                    ? btn(
                        'Remove listing',
                        `removeListing(${d.id})`,
                        'secondary'
                    )
                    : ''
                }

            </section>

        `).join('') || '<p>No listings yet.</p>'
    );

    app.innerHTML += btn('Create listing', 'sell()');
}

function removeListing(id) {

    data.listings = data.listings.filter(d => d.id !== id);

    save();

    listings();
}

/* TRANSACTION AND SHIPPING STATUS */

const stages = [
    'Payment held (demo)',
    'Device prepared',
    'Shipping label generated',
    'Shipped',
    'Delivered',
    'Payment released',
    'Return requested'
];

/* MY SALES AND MY PURCHASES */

function orders(seller) {

    show(seller ? 'My sales' : 'My purchases', `

        <p class="muted">
            Both roles are available for testing
            the complete transaction.
        </p>

        ${data.orders.map(o => `

            <section class="panel">

                <h2>${esc(o.device.model)}</h2>

                <p>
                    ${money(o.device.price)} · ${stages[o.status]}
                </p>

                <p>Order #${o.id}</p>

                ${o.status >= 2 && o.status <= 5
                    ? `<p>Demo tracking: JG${o.id}</p>`
                    : ''
                }

                ${seller && o.status < 4

                    ? btn([
                        'Confirm device wiped and packed',
                        'Generate demo shipping label',
                        'Mark shipped',
                        'Simulate delivery'
                    ][o.status],

                    `advance(${o.id}, ${o.status + 1}, true)`)

                    : ''
                }

                ${!seller && o.status === 4

                    ? btn(
                        'Device matches description',
                        `advance(${o.id}, 5, false)`
                    )

                    + btn(
                        'Report issue / request return',
                        `advance(${o.id}, 6, false)`,
                        'secondary'
                    )

                    : ''
                }

                ${!seller && o.status < 4
                    ? '<p>Awaiting seller shipment updates.</p>'
                    : ''
                }

                ${o.status === 5
                    ? '<p>Transaction complete.</p>'
                    : ''
                }

            </section>

        `).join('')}

        ${data.orders.length
            ? ''
            : '<p>No transactions yet.</p>'
        }

    `);
}

/* UPDATE TRANSACTION */

function advance(id, status, seller) {

    let o = data.orders.find(x => x.id === id);

    o.status = status;

    data.notices.push(
        o.device.model + ': ' + stages[status]
    );

    save();

    orders(seller);
}

/* NOTIFICATIONS */

function notices() {

    show('Notifications',

        data.notices.map(n => `
            <p class="panel">${esc(n)}</p>
        `).join('')

        || '<p>No notifications yet.</p>'
    );
}

/* FUTURE ACCOUNT FEATURES */

function placeholder(i) {

    show(

        [
            'Payment methods',
            'Shipping addresses',
            'Help and support'
        ][i],

        `<p class="panel">
            Demonstration only.
            No personal information is collected.
            Real account services are not connected.
        </p>`
    );
}

/* START APPLICATION */

home();
