import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart3, TableIcon } from 'lucide-react';

interface DataVisualizationProps {
  rawData: Array<{
    source: string;
    sourceName: string;
    success: boolean;
    data: any;
  }>;
}

export const DataVisualization = ({ rawData }: DataVisualizationProps) => {
  const processData = (dataSource: any) => {
    if (!dataSource.data || !dataSource.data.records) return [];
    
    // Take first 10 records for visualization
    return dataSource.data.records.slice(0, 10).map((record: any, idx: number) => {
      const processed: any = { index: idx + 1 };
      
      // Extract numeric fields for charting
      Object.keys(record).forEach(key => {
        const value = record[key];
        if (typeof value === 'number') {
          processed[key] = value;
        } else if (typeof value === 'string' && !isNaN(parseFloat(value))) {
          processed[key] = parseFloat(value);
        } else {
          processed[key] = value;
        }
      });
      
      return processed;
    });
  };

  const getTableData = (dataSource: any) => {
    if (!dataSource.data || !dataSource.data.records) return [];
    return dataSource.data.records.slice(0, 20);
  };

  const getNumericFields = (data: any[]) => {
    if (data.length === 0) return [];
    const sample = data[0];
    return Object.keys(sample).filter(key => 
      typeof sample[key] === 'number' && key !== 'index'
    );
  };

  const successfulData = rawData.filter(d => d.success && d.data);

  if (successfulData.length === 0) {
    return null;
  }

  return (
    <Card className="p-6 bg-card shadow-lg border-2">
      <div className="space-y-6">
        <h3 className="font-semibold text-lg text-foreground flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-primary" />
          Live Data Visualization
        </h3>

        {successfulData.map((dataSource, idx) => {
          const processedData = processData(dataSource);
          const tableData = getTableData(dataSource);
          const numericFields = getNumericFields(processedData);

          if (processedData.length === 0) return null;

          return (
            <div key={idx} className="space-y-4">
              <div className="flex items-center gap-2 py-2 border-b">
                <div className="h-2 w-2 bg-primary rounded-full" />
                <h4 className="font-medium text-foreground">{dataSource.sourceName}</h4>
              </div>

              <Tabs defaultValue="chart" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="chart">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Chart View
                  </TabsTrigger>
                  <TabsTrigger value="table">
                    <TableIcon className="h-4 w-4 mr-2" />
                    Table View
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="chart" className="space-y-4">
                  {numericFields.length > 0 ? (
                    <div className="space-y-6">
                      {/* Bar Chart */}
                      <div className="bg-muted/30 p-4 rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground mb-4">Bar Chart Comparison</p>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={processedData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="index" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            {numericFields.slice(0, 3).map((field, i) => (
                              <Bar 
                                key={field} 
                                dataKey={field} 
                                fill={`hsl(var(--primary) / ${1 - i * 0.2})`}
                              />
                            ))}
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Line Chart */}
                      <div className="bg-muted/30 p-4 rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground mb-4">Trend Analysis</p>
                        <ResponsiveContainer width="100%" height={300}>
                          <LineChart data={processedData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="index" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            {numericFields.slice(0, 3).map((field, i) => (
                              <Line 
                                key={field} 
                                type="monotone" 
                                dataKey={field} 
                                stroke={`hsl(var(--primary) / ${1 - i * 0.2})`}
                                strokeWidth={2}
                              />
                            ))}
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No numeric data available for charting</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="table">
                  <div className="bg-muted/30 p-4 rounded-lg overflow-auto max-h-[600px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {tableData.length > 0 && Object.keys(tableData[0]).slice(0, 6).map((key) => (
                            <TableHead key={key} className="font-semibold">{key}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tableData.map((row: any, rowIdx: number) => (
                          <TableRow key={rowIdx}>
                            {Object.keys(row).slice(0, 6).map((key, cellIdx) => (
                              <TableCell key={cellIdx} className="text-sm">
                                {typeof row[key] === 'object' 
                                  ? JSON.stringify(row[key]) 
                                  : String(row[key]).substring(0, 50)}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {tableData.length === 20 && (
                      <p className="text-xs text-muted-foreground mt-4 text-center">
                        Showing first 20 records
                      </p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
