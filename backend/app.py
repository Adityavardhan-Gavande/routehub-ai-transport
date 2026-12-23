from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_bcrypt import Bcrypt
import mysql.connector
import os
import time
import json

app = Flask(__name__)
CORS(app)
bcrypt = Bcrypt(app)

def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", "rootsql"),
        database=os.getenv("DB_NAME", "routehub_db"),
        port=int(os.getenv("DB_PORT", 3306))
    )

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    full_name = data.get('full_name')
    company = data.get('company', '')
    email = data.get('email')
    password = data.get('password')

    if not full_name or not email or not password:
        return jsonify({'error': 'All required fields must be filled'}), 400

    hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({'error': 'Email address is already registered'}), 400

        cursor.execute(
            "INSERT INTO users (full_name, company, email, password) VALUES (%s, %s, %s, %s)",
            (full_name, company, email, hashed_pw)
        )
        conn.commit()
        user_id = cursor.lastrowid

        cursor.close()
        conn.close()

        return jsonify({
            'message': 'Account created successfully',
            'user': {
                'id': user_id,
                'full_name': full_name,
                'company': company,
                'email': email
            }
        }), 201

    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if user and bcrypt.check_password_hash(user['password'], password):
            return jsonify({
                'message': 'Login successful',
                'user': {
                    'id': user['id'],
                    'full_name': user['full_name'],
                    'company': user['company'],
                    'email': user['email']
                }
            }), 200
        else:
            return jsonify({'error': 'Invalid email or password'}), 401

    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

# Secure Password Verification Route for Billing Operations
@app.route('/api/verify-password', methods=['POST'])
def verify_password():
    data = request.get_json()
    user_id = data.get('user_id')
    password = data.get('password')

    if not user_id or not password:
        return jsonify({'error': 'User ID and password are required'}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT password FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        cursor.close()
        conn.close()

        if user and bcrypt.check_password_hash(user['password'], password):
            return jsonify({'success': True, 'message': 'Password verified successfully'}), 200
        else:
            return jsonify({'success': False, 'error': 'Invalid password'}), 401
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500


# --- User Profile & Business Details Update Route for Settings ---
@app.route('/api/users/<int:user_id>', methods=['PUT'])
def update_user_profile(user_id):
    data = request.get_json()
    full_name = data.get('fullName')
    company = data.get('company', '')
    email = data.get('email')
    phone = data.get('phone', '')
    gstin = data.get('gstin', '')
    address = data.get('address', '')
    currency = data.get('currency', 'INR')

    if not full_name or not email:
        return jsonify({'error': 'Full name and email are required'}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("SELECT id FROM users WHERE email = %s AND id != %s", (email, user_id))
        if cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({'error': 'Email is already in use by another account'}), 400

        cursor.execute(
            """UPDATE users 
               SET full_name = %s, company = %s, email = %s, phone = %s, gstin = %s, address = %s, currency = %s 
               WHERE id = %s""",
            (full_name, company, email, phone, gstin, address, currency, user_id)
        )
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            'message': 'Profile updated successfully',
            'user': {
                'id': user_id,
                'full_name': full_name,
                'company': company,
                'email': email,
                'phone': phone,
                'gstin': gstin,
                'address': address,
                'currency': currency
            }
        }), 200

    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500


@app.route('/api/users/<int:user_id>/password', methods=['PUT'])
def update_user_password(user_id):
    data = request.get_json()
    current_password = data.get('current_password')
    new_password = data.get('new_password')

    if not current_password or not new_password:
        return jsonify({'error': 'Current and new passwords are required'}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT password FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()

        if not user or not bcrypt.check_password_hash(user['password'], current_password):
            cursor.close()
            conn.close()
            return jsonify({'error': 'Incorrect current password'}), 400

        hashed_new_pw = bcrypt.generate_password_hash(new_password).decode('utf-8')
        cursor.execute("UPDATE users SET password = %s WHERE id = %s", (hashed_new_pw, user_id))
        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({'message': 'Password updated successfully'}), 200

    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500


@app.route('/api/analytics/overview', methods=['GET'])
@app.route('/api/analytics/<period_path>', methods=['GET'])
def get_overview_analytics(period_path=None):
    user_id = request.args.get('user_id', 1)
    try:
        conn = get_db_connection()
        if not conn:
            return jsonify({'total_revenue': 0, 'total_expense': 0, 'net_profit': 0, 'breakdown': []}), 200
            
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT company, full_name FROM users WHERE id = %s", (user_id,))
        u_info = cursor.fetchone()
        default_name = (u_info['company'] if u_info and u_info['company'] else (u_info['full_name'] if u_info else '')).lower() if u_info else ''

        cursor.execute("SELECT amount, product_description, due_date FROM billing_invoices WHERE user_id = %s", (user_id,))
        invoices = cursor.fetchall()

        total_revenue = 0.0
        total_expense = 0.0
        breakdown_map = {}

        for inv in invoices:
            amt = float(inv['amount'] or 0)
            is_receivable = True
            desc = inv.get('product_description', '')
            if desc:
                try:
                    parsed = json.loads(desc)
                    sender_name = parsed.get('billFrom', {}).get('name', '').lower()
                    if default_name and sender_name and default_name not in sender_name:
                        is_receivable = False
                except:
                    pass
            
            if is_receivable:
                total_revenue += amt
            else:
                total_expense += amt

            d_str = str(inv.get('due_date', ''))
            label = d_str[:7] if d_str and len(d_str) >= 7 else '2026-10'
            if label not in breakdown_map:
                breakdown_map[label] = {'label': label, 'revenue': 0.0, 'expense': 0.0}
            if is_receivable:
                breakdown_map[label]['revenue'] += amt
            else:
                breakdown_map[label]['expense'] += amt

        net_profit = total_revenue - total_expense
        breakdown = list(breakdown_map.values())

        cursor.close()
        conn.close()

        return jsonify({
            'total_revenue': total_revenue,
            'total_expense': total_expense,
            'net_profit': net_profit,
            'breakdown': breakdown or []
        }), 200

    except Exception as e:
        print("Analytics Error:", str(e))
        return jsonify({
            'total_revenue': 0.0,
            'total_expense': 0.0,
            'net_profit': 0.0,
            'breakdown': []
        }), 200


@app.route('/api/billing/summary', methods=['GET'])
def get_billing_summary():
    user_id = request.args.get('user_id', 1)
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT SUM(amount) as total_receivable FROM billing_invoices WHERE status='pending_receive' AND user_id = %s", (user_id,))
        rec_res = cursor.fetchone()
        total_receivable = rec_res['total_receivable'] or 0.0

        cursor.execute("SELECT SUM(amount) as total_payable FROM billing_invoices WHERE status='pending_pay' AND user_id = %s", (user_id,))
        pay_res = cursor.fetchone()
        total_payable = pay_res['total_payable'] or 0.0

        cursor.execute("SELECT * FROM billing_invoices WHERE status IN ('pending_receive', 'pending_pay') AND user_id = %s ORDER BY due_date ASC", (user_id,))
        active_invoices = cursor.fetchall()

        cursor.execute("SELECT * FROM billing_invoices WHERE status = 'settled' AND user_id = %s ORDER BY due_date DESC", (user_id,))
        history_invoices = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify({
            'total_receivable': total_receivable,
            'total_payable': total_payable,
            'active_invoices': active_invoices,
            'history_invoices': history_invoices
        }), 200

    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500


@app.route('/api/billing/summary', methods=['POST'])
def add_billing_invoice():
    data = request.get_json()
    user_id = data.get('user_id', 1)
    client_name = data.get('client_name')
    invoice_number = data.get('invoice_number', f"INV-{int(time.time())}")
    status = data.get('status', 'pending_receive')
    due_date = data.get('due_date')
    product_description = data.get('product_description', '')
    custom_field = data.get('custom_field', '')
    bill_photo_path = data.get('bill_photo_path', '')

    try:
        quantity = float(data.get('quantity', 1.0))
        unit_price = float(data.get('unit_price', 0.0))
        amount = float(data.get('amount', 0.0))
    except (ValueError, TypeError):
        amount = 0.0
        quantity = 1.0
        unit_price = 0.0

    if not client_name or not amount:
        return jsonify({'error': 'Client name and amount are required'}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute(
            """INSERT INTO billing_invoices 
               (user_id, client_name, invoice_number, product_description, quantity, unit_price, amount, custom_field, bill_photo_path, status, due_date) 
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (user_id, client_name, invoice_number, product_description, quantity, unit_price, amount, custom_field, bill_photo_path, status, due_date)
        )
        
        trans_type = 'revenue' if status == 'pending_receive' else 'expense'
        cursor.execute(
            """INSERT INTO transactions (user_id, type, amount, date, description) 
               VALUES (%s, %s, %s, NOW(), %s)""",
            (user_id, trans_type, amount, f"Invoice {invoice_number} - {client_name}")
        )

        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Invoice recorded and synced successfully'}), 201
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500


@app.route('/api/billing/<int:invoice_id>', methods=['PUT'])
def update_invoice(invoice_id):
    data = request.get_json()
    client_name = data.get('client_name')
    invoice_number = data.get('invoice_number')
    product_description = data.get('product_description', '')
    status = data.get('status', 'pending_receive')
    due_date = data.get('due_date')
    custom_field = data.get('custom_field', '')
    bill_photo_path = data.get('bill_photo_path', '')

    try:
        quantity = float(data.get('quantity', 1.0))
        unit_price = float(data.get('unit_price', 0.0))
        amount = float(data.get('amount', 0.0))
    except (ValueError, TypeError):
        amount = 0.0
        quantity = 1.0
        unit_price = 0.0

    if not client_name or not amount:
        return jsonify({'error': 'Client name and amount are required'}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """UPDATE billing_invoices 
               SET client_name = %s, invoice_number = %s, product_description = %s, 
                   quantity = %s, unit_price = %s, amount = %s, custom_field = %s, 
                   bill_photo_path = %s, status = %s, due_date = %s 
               WHERE id = %s""",
            (client_name, invoice_number, product_description, quantity, unit_price, amount, custom_field, bill_photo_path, status, due_date, invoice_id)
        )
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Invoice updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500


@app.route('/api/billing/<int:invoice_id>/settle', methods=['PUT'])
def settle_invoice(invoice_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE billing_invoices SET status = 'settled' WHERE id = %s", (invoice_id,))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Invoice marked as settled successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500


@app.route('/api/billing/<int:invoice_id>', methods=['DELETE'])
def delete_invoice(invoice_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM billing_invoices WHERE id = %s", (invoice_id,))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Invoice deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500


@app.route('/api/trucks', methods=['GET'])
def get_trucks():
    user_id = request.args.get('user_id', 1)
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM trucks WHERE user_id = %s ORDER BY id DESC", (user_id,))
        trucks = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify({'trucks': trucks}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/trucks', methods=['POST'])
def add_truck():
    data = request.get_json()
    user_id = data.get('user_id', 1)
    company_name = data.get('company_name', '')
    truck_number = data.get('truck_number')
    driver_name = data.get('driver_name')
    phone_number = data.get('phone_number', '')
    route = data.get('route', '')
    material_description = data.get('material_description', '')
    status = data.get('status', 'Active')
    truck_date = data.get('truck_date') # <-- Truck date captured from frontend
    
    try:
        freight_amount = float(data.get('freight_amount', 0.0))
    except (ValueError, TypeError):
        freight_amount = 0.0

    if not truck_number or not driver_name:
        return jsonify({'error': 'Truck number and driver name are required'}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO trucks (user_id, company_name, truck_number, driver_name, phone_number, route, material_description, freight_amount, status, truck_date) 
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (user_id, company_name, truck_number, driver_name, phone_number, route, material_description, freight_amount, status, truck_date)
        )
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Truck added successfully'}), 201
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/trucks/<int:truck_id>', methods=['PUT'])
def update_truck(truck_id):
    data = request.get_json()
    status = data.get('status')
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE trucks SET status = %s WHERE id = %s", (status, truck_id))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Truck updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/trucks/<int:truck_id>', methods=['DELETE'])
def delete_truck(truck_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM trucks WHERE id = %s", (truck_id,))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Truck deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/stocks', methods=['GET'])
def get_stocks():
    user_id = request.args.get('user_id', 1)
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM stocks WHERE user_id = %s ORDER BY id DESC", (user_id,))
        stocks = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify({'stocks': stocks}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/stocks/summary', methods=['GET'])
def get_stock_summary():
    user_id = request.args.get('user_id', 1)
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT item_name, 
                   SUM(CASE WHEN status = 'Dispatched' THEN -quantity ELSE quantity END) as total_quantity,
                   COUNT(id) as total_batches,
                   MIN(warehouse_location) as warehouse_location,
                   MAX(alert_threshold) as alert_threshold
            FROM stocks 
            WHERE user_id = %s 
            GROUP BY item_name
        """, (user_id,))
        summary = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify({'summary': summary}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/stocks', methods=['POST'])
def add_stock():
    data = request.get_json()
    user_id = data.get('user_id', 1)
    company_name = data.get('company_name', '')
    item_name = data.get('item_name')
    warehouse_location = data.get('warehouse_location', '')
    supplier_phone = data.get('supplier_phone', '')
    status = data.get('status', 'In Stock')
    stock_date = data.get('stock_date') # <-- Captured stock_date from frontend request

    try:
        quantity = float(data.get('quantity', 0.0))
    except (ValueError, TypeError):
        quantity = 0.0

    try:
        unit_price = float(data.get('unit_price', 0.0))
    except (ValueError, TypeError):
        unit_price = 0.0

    try:
        alert_threshold = float(data.get('alert_threshold', 50.0))
    except (ValueError, TypeError):
        alert_threshold = 50.0

    if not item_name:
        return jsonify({'error': 'Item name is required'}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO stocks (user_id, company_name, item_name, quantity, unit_price, warehouse_location, supplier_phone, status, alert_threshold, stock_date) 
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (user_id, company_name, item_name, quantity, unit_price, warehouse_location, supplier_phone, status, alert_threshold, stock_date)
        )
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Stock operation recorded successfully'}), 201
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/stocks/threshold', methods=['PUT'])
def update_stock_threshold():
    try:
        data = request.get_json()
        user_id = data.get('user_id', 1)
        item_name = data.get('item_name')
        try:
            alert_threshold = float(data.get('alert_threshold', 50.0))
        except (ValueError, TypeError):
            alert_threshold = 50.0

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE stocks SET alert_threshold = %s WHERE user_id = %s AND item_name = %s", (alert_threshold, user_id, item_name))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Alert threshold updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/stocks/<int:stock_id>', methods=['DELETE'])
def delete_stock(stock_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM stocks WHERE id = %s", (stock_id,))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Stock entry deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500



@app.route('/api/billing/<int:invoice_id>/unsettle', methods=['PUT'])
def unsettle_invoice(invoice_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE billing_invoices SET status = 'pending_receive' WHERE id = %s", (invoice_id,))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Invoice marked as active successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user_profile(user_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, full_name, company, email, phone, gstin, address, currency FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        cursor.close()
        conn.close()

        if user:
            return jsonify({'user': user}), 200
        else:
            return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500

@app.route('/api/ai/chat', methods=['POST'])
def ai_chat():
    data = request.get_json()
    user_id = data.get('user_id', 1)
    message = data.get('message', '').strip().lower()

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        reply = ""
        greetings = ['hi', 'hello', 'hey', 'hii', 'helo', 'namaste', 'good morning', 'good afternoon', 'good evening', 'how are you']
        
        if message in greetings or any(message.startswith(g + ' ') for g in greetings):
            cursor.execute("SELECT full_name FROM users WHERE id = %s", (user_id,))
            u_info = cursor.fetchone()
            user_name = u_info['full_name'] if u_info and u_info['full_name'] else 'Admin'
            reply = (
                f"👋 Hello {user_name}! Welcome to Osiris AI Assistant.\n\n"
                f"I am synced live with your RouteHub logistics, warehouse stock, and billing records. "
                f"You can ask me about your Trucks, Stock, Dues & Bills, or Profit & Loss analysis!"
            )

        elif 'truck' in message or 'fleet' in message:
            cursor.execute("SELECT truck_number, driver_name, status FROM trucks WHERE user_id = %s", (user_id,))
            trucks = cursor.fetchall()
            if trucks:
                active = [t for t in trucks if t['status'] != 'Completed']
                reply = f"🚚 Active Fleet Units: {len(active)} active out of {len(trucks)} total.\n" + "\n".join([f"• Truck #{t['truck_number']} ({t['driver_name']}) - Status: {t['status']}" for t in active[:5]])
            else:
                reply = "No trucks found in your fleet database."
                
        elif 'stock' in message or 'inventory' in message:
            cursor.execute("SELECT item_name, SUM(quantity) as qty FROM stocks WHERE user_id = %s GROUP BY item_name", (user_id,))
            stocks = cursor.fetchall()
            if stocks:
                reply = "📦 Warehouse Stock Summary:\n" + "\n".join([f"• {s['item_name']}: {s['qty']} units available" for s in stocks[:5]])
            else:
                reply = "No stock inventory found in warehouse."
                
        elif 'bill' in message or 'due' in message or 'payment' in message or 'receivable' in message or 'payable' in message:
            cursor.execute("SELECT company, full_name FROM users WHERE id = %s", (user_id,))
            u_info = cursor.fetchone()
            default_name = (u_info['company'] if u_info and u_info['company'] else (u_info['full_name'] if u_info else '')).lower() if u_info else ''

            cursor.execute("SELECT amount, product_description, status FROM billing_invoices WHERE user_id = %s", (user_id,))
            invoices = cursor.fetchall()

            active_invoices = [
                inv for inv in invoices
                if (inv.get('status') or '').lower() not in ('settled', 'paid', 'completed')
            ]

            rec = 0.0
            pay = 0.0

            for inv in active_invoices:
                amt = float(inv['amount'] or 0)
                is_receivable = True
                desc = inv.get('product_description') or ''
                if desc:
                    try:
                        parsed = json.loads(desc)
                        sender_name = (parsed.get('billFrom') or {}).get('name', '').lower()
                        if default_name and sender_name and default_name not in sender_name:
                            is_receivable = False
                    except Exception:
                        pass

                if is_receivable:
                    rec += amt
                else:
                    pay += amt

            reply = (
                f"💳 Billing Dues & Payments Overview:\n\n"
                f"• Pending Receivable: ₹{rec:,.2f}\n"
                f"• Pending Payable: ₹{pay:,.2f}\n"
                f"• Active Invoices Count: {len(active_invoices)}"
            )
            
        elif 'profit' in message or 'loss' in message or 'analysis' in message:
            cursor.execute("SELECT company, full_name FROM users WHERE id = %s", (user_id,))
            u_info = cursor.fetchone()
            default_name = (u_info['company'] if u_info and u_info['company'] else (u_info['full_name'] if u_info else '')).lower() if u_info else ''

            cursor.execute("SELECT amount, product_description FROM billing_invoices WHERE user_id = %s", (user_id,))
            invoices = cursor.fetchall()

            total_rev = 0.0
            total_exp = 0.0

            for inv in invoices:
                amt = float(inv['amount'] or 0)
                is_receivable = True
                desc = inv.get('product_description', '')
                if desc:
                    try:
                        parsed = json.loads(desc)
                        sender_name = parsed.get('billFrom', {}).get('name', '').lower()
                        if default_name and sender_name and default_name not in sender_name:
                            is_receivable = False
                    except:
                        pass
                
                if is_receivable:
                    total_rev += amt
                else:
                    total_exp += amt

            net_profit = total_rev - total_exp
            
            reply = f"📊 Live Financial Profit & Loss Analysis (BillingHub Synced):\n\n" \
                    f"• Total Revenue: +₹{total_rev:,.2f}\n" \
                    f"• Total Expense: -₹{total_exp:,.2f}\n" \
                    f"• Net Balance / Profit: ₹{net_profit:,.2f}\n" \
                    f"• Status: {'🟢 Profitable Operation' if net_profit >= 0 else '🔴 Loss Running'}\n\n" \
                    f"💡 Pro-Tips to Boost Profit & Cut Costs:\n" \
                    f"1. Optimize Fuel & Route Planning: Smart routing reduces fuel costs by up to 12%.\n" \
                    f"2. Faster Invoice Follow-ups: Clear pending receivables on time to improve cash flow.\n" \
                    f"3. Regular Fleet Servicing: Prevents sudden high repair expenses."
                    
        elif 'support' in message or 'help' in message:
            reply = "📞 RouteHub Support Helpdesk:\n\n• Phone: +91 9665901890 / +91 20 2700 8899\n• Email: support@routehub.com\n\nOur team is available 24x7 for logistics & billing assistance."
            
        else:
            reply = f"Osiris AI: I understand your query '{message}'. If you need specific details, please ask about your Trucks, Stocks, Billing, or Profit/Loss, or contact our support team for further assistance!"

        cursor.close()
        conn.close()
        return jsonify({'reply': reply}), 200
    except Exception as e:
        return jsonify({'reply': f"AI Database Error: {str(e)}"}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)