import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView
} from 'react-native';

// Your existing Flask backend
const API = process.env.EXPO_PUBLIC_API_URL;

export default function App() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [vacancies, setVacancies] = useState([]);
  const [message, setMessage] = useState('');

  async function apiRequest(path, options = {}) {
    if (!API) {
      throw new Error('Backend URL is not configured');
    }

    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Request failed');
    }

    return data;
  }

  async function handleAuth() {
    try {
      setMessage('Please wait...');

      if (mode === 'register') {
        await apiRequest('/api/register', {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            password
          })
        });

        setMode('login');
        setPassword('');
        setMessage('Registration successful. Please login.');
        return;
      }

      const data = await apiRequest('/api/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      setToken(data.token);
      setUser(data.user);

      const jobs = await apiRequest('/api/vacancies');
      setVacancies(jobs);

      setMessage('Welcome to MultiRecruit!');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleApply(vacancyId) {
    try {
      setMessage('Submitting application...');

      const data = await apiRequest('/api/apply', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Client-Channel': 'MOBILE'
        },
        method: 'POST',
        body: JSON.stringify({
          vacancy_id: vacancyId
        })
      });

      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    }
  }

  function logout() {
    setToken('');
    setUser(null);
    setVacancies([]);
    setPassword('');
    setMessage('You have logged out.');
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>

        <View style={styles.header}>
          <Text style={styles.title}>MultiRecruit</Text>
          <Text style={styles.subtitle}>
            Mobile Recruitment Portal
          </Text>
        </View>

        <Text style={styles.message}>{message}</Text>

        {!user ? (
          <View style={styles.card}>
            <Text style={styles.heading}>
              {mode === 'login' ? 'Applicant Login' : 'Create Account'}
            </Text>

            {mode === 'register' && (
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={name}
                onChangeText={setName}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="Email Address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <TextInput
              style={styles.input}
              placeholder="Password (minimum 8 characters)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleAuth}
            >
              <Text style={styles.buttonText}>
                {mode === 'login' ? 'Login' : 'Register'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setMessage('');
              }}
            >
              <Text style={styles.link}>
                {mode === 'login'
                  ? 'New applicant? Create account'
                  : 'Already registered? Login'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <View style={styles.card}>
              <Text style={styles.heading}>
                Welcome, {user.name}
              </Text>
              <Text style={styles.subtitle}>
                Available vacancies
              </Text>
            </View>

            {vacancies.map((job) => (
              <View key={job.id} style={styles.card}>
                <Text style={styles.jobTitle}>
                  {job.position}
                </Text>

                <Text style={styles.status}>
                  Status: {job.status}
                </Text>

                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleApply(job.id)}
                  disabled={job.status !== 'Open'}
                >
                  <Text style={styles.buttonText}>
                    Apply Now
                  </Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity
              style={styles.logout}
              onPress={logout}
            >
              <Text style={styles.buttonText}>Logout</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FA'
  },
  content: {
    padding: 20
  },
  header: {
    backgroundColor: '#194D83',
    padding: 25,
    borderRadius: 15,
    marginBottom: 20
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold'
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 15,
    marginTop: 8
  },
  message: {
    color: '#194D83',
    marginBottom: 15,
    fontSize: 14
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#D9E2EF'
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#194D83',
    marginBottom: 15
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    fontSize: 16
  },
  button: {
    backgroundColor: '#194D83',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },
  link: {
    color: '#194D83',
    textAlign: 'center',
    marginTop: 20
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#194D83'
  },
  status: {
    marginTop: 10,
    color: '#16A34A'
  },
  logout: {
    backgroundColor: '#64748B',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 30
  }
});