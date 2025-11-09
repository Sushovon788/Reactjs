import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Card,
  CardContent,
  Typography,
  Avatar,
  Button,
  ButtonGroup,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
  CircularProgress
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People,
  VideoLibrary,
  AttachMoney,
  Visibility,
  Assessment,
  PieChart,
  BarChart,
  Download,
  Print
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('month');
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Analytics data
  const [overview, setOverview] = useState({
    totalRevenue: 0,
    totalUsers: 0,
    totalVideos: 0,
    totalViews: 0,
    revenueGrowth: 0,
    userGrowth: 0,
    videoGrowth: 0,
    viewGrowth: 0
  });

  const [chartData, setChartData] = useState({
    userGrowth: [],
    revenueData: [],
    videoStats: [],
    categoryDistribution: [],
    deviceStats: [],
    topVideos: [],
    topUsers: [],
    engagementData: []
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/analytics', {
        params: { timeRange }
      });
      
      setOverview(response.data.overview);
      setChartData(response.data.charts);
    } catch (error) {
      toast.error('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const exportData = (format) => {
    // Implementation for exporting data
    toast.success(`Exporting data as ${format}...`);
  };

  // Color palette for charts
  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0'];

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 1 }}>
          <Typography variant="body2">{label}</Typography>
          {payload.map((entry, index) => (
            <Typography
              key={index}
              variant="body2"
              style={{ color: entry.color }}
            >
              {entry.name}: {entry.value}
            </Typography>
          ))}
        </Paper>
      );
    }
    return null;
  };

  // Overview Cards
  const OverviewCard = ({ title, value, growth, icon, color }) => (
    <Card className={`stat-card ${color}`}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4">
              {title.includes('Revenue') ? '$' : ''}
              <CountUp end={value} duration={2} separator="," />
            </Typography>
            <Box display="flex" alignItems="center" mt={1}>
              {growth > 0 ? (
                <TrendingUp color="success" fontSize="small" />
              ) : (
                <TrendingDown color="error" fontSize="small" />
              )}
              <Typography
                variant="body2"
                color={growth > 0 ? 'success.main' : 'error.main'}
                sx={{ ml: 0.5 }}
              >
                {Math.abs(growth)}% from last {timeRange}
              </Typography>
            </Box>
          </Box>
          <Avatar className="stat-icon" sx={{ bgcolor: `${color}.main` }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box className="analytics-dashboard">
      {/* Header */}
      <Box className="analytics-header" sx={{ mb: 3 }}>
        <Typography variant="h4">Analytics Dashboard</Typography>
        
        <Box display="flex" gap={2}>
          {/* Time Range Selector */}
          <ButtonGroup variant="outlined" size="small">
            {['week', 'month', 'quarter', 'year'].map((range) => (
              <Button
                key={range}
                onClick={() => setTimeRange(range)}
                variant={timeRange === range ? 'contained' : 'outlined'}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </Button>
            ))}
          </ButtonGroup>

          {/* Export Options */}
          <Button
            startIcon={<Download />}
            variant="outlined"
            size="small"
            onClick={() => exportData('csv')}
          >
            Export
          </Button>
          
          <Button
            startIcon={<Print />}
            variant="outlined"
            size="small"
            onClick={() => window.print()}
          >
            Print
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" p={5}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Overview Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <OverviewCard
                  title="Total Revenue"
                  value={overview.totalRevenue}
                  growth={overview.revenueGrowth}
                  icon={<AttachMoney />}
                  color="primary"
                />
              </motion.div>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <OverviewCard
                  title="Total Users"
                  value={overview.totalUsers}
                  growth={overview.userGrowth}
                  icon={<People />}
                  color="secondary"
                />
              </motion.div>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <OverviewCard
                  title="Total Videos"
                  value={overview.totalVideos}
                  growth={overview.videoGrowth}
                  icon={<VideoLibrary />}
                  color="success"
                />
              </motion.div>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <OverviewCard
                  title="Total Views"
                  value={overview.totalViews}
                  growth={overview.viewGrowth}
                  icon={<Visibility />}
                  color="warning"
                />
              </motion.div>
            </Grid>
          </Grid>

          {/* Charts Section */}
          <Paper sx={{ p: 2, mb: 3 }}>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
              <Tab label="Overview" icon={<Assessment />} />
              <Tab label="Users" icon={<People />} />
              <Tab label="Content" icon={<VideoLibrary />} />
              <Tab label="Revenue" icon={<AttachMoney />} />
            </Tabs>

            <Box sx={{ mt: 3 }}>
              {/* Overview Tab */}
              {tabValue === 0 && (
                <Grid container spacing={3}>
                  {/* User Growth Chart */}
                  <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        User Growth
                      </Typography>
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={chartData.userGrowth}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Legend />
                          <Area
                            type="monotone"
                            dataKey="newUsers"
                            stackId="1"
                            stroke="#8884d8"
                            fill="#8884d8"
                          />
                          <Area
                            type="monotone"
                            dataKey="activeUsers"
                            stackId="1"
                            stroke="#82ca9d"
                            fill="#82ca9d"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  {/* Category Distribution */}
                  <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Content by Category
                      </Typography>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={chartData.categoryDistribution}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {chartData.categoryDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  {/* Engagement Metrics */}
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Engagement Metrics
                      </Typography>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData.engagementData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Legend />
                          <Line type="monotone" dataKey="views" stroke="#8884d8" />
                          <Line type="monotone" dataKey="likes" stroke="#82ca9d" />
                          <Line type="monotone" dataKey="comments" stroke="#ffc658" />
                        </LineChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>
                </Grid>
              )}

              {/* Users Tab */}
              {tabValue === 1 && (
                <Grid container spacing={3}>
                  {/* Device Stats */}
                  <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Users by Device
                      </Typography>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData.deviceStats}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="device" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="users" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  {/* Top Users Table */}
                  <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Top Active Users
                      </Typography>
                      <TableContainer>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>User</TableCell>
                              <TableCell align="right">Videos Watched</TableCell>
                              <TableCell align="right">Engagement</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {chartData.topUsers?.map((user, index) => (
                              <TableRow key={index}>
                                <TableCell>
                                  <Box display="flex" alignItems="center">
                                    <Avatar sx={{ width: 24, height: 24, mr: 1 }}>
                                      {user.name?.charAt(0)}
                                    </Avatar>
                                    {user.name}
                                  </Box>
                                </TableCell>
                                <TableCell align="right">{user.videosWatched}</TableCell>
                                <TableCell align="right">
                                  <Chip
                                    label={`${user.engagement}%`}
                                    size="small"
                                    color={user.engagement > 70 ? 'success' : 'default'}
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Paper>
                  </Grid>
                </Grid>
              )}

              {/* Content Tab */}
              {tabValue === 2 && (
                <Grid container spacing={3}>
                  {/* Video Performance */}
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Video Performance
                      </Typography>
                      <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={chartData.videoStats}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="title" angle={-45} textAnchor="end" height={100} />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Legend />
                          <Bar dataKey="views" fill="#8884d8" />
                          <Bar dataKey="likes" fill="#82ca9d" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  {/* Top Videos Table */}
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Top Performing Videos
                      </Typography>
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell>Video Title</TableCell>
                              <TableCell>Category</TableCell>
                              <TableCell align="right">Views</TableCell>
                              <TableCell align="right">Likes</TableCell>
                              <TableCell align="right">Comments</TableCell>
                              <TableCell align="right">Engagement Rate</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {chartData.topVideos?.map((video, index) => (
                              <TableRow key={index}>
                                <TableCell>{video.title}</TableCell>
                                <TableCell>
                                  <Chip label={video.category} size="small" />
                                </TableCell>
                                <TableCell align="right">{video.views}</TableCell>
                                <TableCell align="right">{video.likes}</TableCell>
                                <TableCell align="right">{video.comments}</TableCell>
                                <TableCell align="right">
                                  <LinearProgress
                                    variant="determinate"
                                    value={video.engagementRate}
                                    sx={{ width: 100 }}
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Paper>
                  </Grid>
                </Grid>
              )}

              {/* Revenue Tab */}
              {tabValue === 3 && (
                <Grid container spacing={3}>
                  {/* Revenue Chart */}
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Revenue Overview
                      </Typography>
                      <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={chartData.revenueData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="revenue" 
                            stroke="#8884d8" 
                            strokeWidth={2}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="subscriptions" 
                            stroke="#82ca9d"
                            strokeWidth={2}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  {/* Revenue Breakdown */}
                  <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Revenue by Source
                      </Typography>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Subscriptions', value: 65 },
                              { name: 'One-time', value: 25 },
                              { name: 'Ads', value: 10 }
                            ]}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {[0, 1, 2].map((index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  {/* Subscription Plans */}
                  <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Subscription Distribution
                      </Typography>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={[
                            { plan: 'Basic', users: 450 },
                            { plan: 'Premium', users: 230 },
                            { plan: 'Annual', users: 120 }
                          ]}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="plan" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="users" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>
                </Grid>
              )}
            </Box>
          </Paper>
        </>
      )}
    </Box>
  );
};

export default Analytics;