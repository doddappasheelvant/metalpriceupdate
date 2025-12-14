#!/bin/bash

# Check daily Firestore read quota usage
# Usage: ./check-quota.sh

echo "📊 Checking Daily Firestore Read Quota..."
echo ""

curl -s "https://us-central1-sonax-3f642.cloudfunctions.net/getQuotaStats" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    if data.get('success'):
        print(f'📅 Date: {data[\"date\"]}')
        print(f'📖 Reads Used: {data[\"readsUsed\"]:,}')
        print(f'📊 Limit: {data[\"limit\"]:,}')
        print(f'✅ Remaining: {data[\"remaining\"]:,}')
        print(f'📈 Usage: {data[\"percentUsed\"]}%')
        print(f'')
        
        status = data['status']
        if status == 'healthy':
            print('✅ Status: Healthy (< 75%)')
        elif status == 'warning':
            print('⚠️  Status: Warning (75-90%)')
        else:
            print('🔴 Status: Critical (> 90%)')
        
        if data['percentUsed'] >= 90:
            print('')
            print('⚠️  WARNING: Quota usage is high!')
            print('   Chart will serve cached data after limit.')
    else:
        print(f'❌ Error: {data.get(\"error\")}')
except Exception as e:
    print(f'❌ Error: {e}')
"

echo ""
echo "💡 To check quota: ./check-quota.sh"
echo "🌐 Or visit: https://us-central1-sonax-3f642.cloudfunctions.net/getQuotaStats"


